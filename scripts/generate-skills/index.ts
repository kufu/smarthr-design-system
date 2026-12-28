import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  parseMetadata,
  loadPublicExports,
  loadPublicExportAliases,
  addAliasGroups,
  assertSmarthrUiVersionMatchesRoot,
} from './lib/parse-metadata.js';
import { collectPropsTablePages, regroupByPropsTable } from './lib/props-table-groups.js';
import { autoSplitGroups } from './lib/auto-split-groups.js';
import { fetchEslintRules, buildComponentRuleMap, type EslintRuleWithContent } from './lib/fetch-eslint-rules.js';
import { parseChecklist } from './lib/parse-checklist.js';
import { parseIndexMdx, type IndexMdxInfo } from './lib/parse-index-mdx.js';
import { collectRelatedComponents } from './lib/related-components.js';
import { buildDirMapping, loadManualMappings, toDocFileName } from './lib/name-mapping.js';
import { renderSkill } from './lib/render-skill.js';
import { renderRouterSkill, type RouterEntry } from './lib/render-router-skill.js';
import { collectPatternChecklists, renderPatternChecklist } from './lib/pattern-checklists.js';
import { articlePathToUrl, collectPatternDocUrls, renderDocUrls, type DocUrlEntry } from './lib/render-doc-urls.js';
import { validateCoverage, printCoverageReport, loadCoverageBaseline, applyCoverageBaseline } from './lib/validate-coverage.js';
import { generateTokenGuides } from './lib/token-guides.js';
import { collectTokenPages } from './lib/token-docs.js';
import { extractTokenNames } from './lib/token-references.js';
import { buildTailwindSections, extractTokenValues, loadPresetTheme, renderTailwindClasses } from './lib/token-tailwind.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

const TAILWIND_GENERATED_NOTICE =
  '<!-- このファイルは scripts/generate-skills が smarthr-ui の Tailwind CSS の preset と src/content/articles/products/design-tokens/ のトークンページから生成しています。直接編集しないでください。 -->';

const SMARTHR_UI_VERSION: string = JSON.parse(
  fs.readFileSync(createRequire(import.meta.url).resolve('smarthr-ui/package.json'), 'utf-8'),
).version;

const ARTICLES_DIR = path.join(REPO_ROOT, 'src/content/articles');
const DESIGN_SYSTEM_DIR = process.env.DESIGN_SYSTEM_DIR ?? path.join(ARTICLES_DIR, 'products/components');
const DESIGN_PATTERNS_DIR = process.env.DESIGN_PATTERNS_DIR ?? path.join(ARTICLES_DIR, 'products/design-patterns');
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? path.join(REPO_ROOT, 'plugins/smarthr-design-system/skills');
// パターンのガイドは記事へのシンボリックリンクで、生成物ではないので、OUTPUT_DIR ではなくリポジトリ側から読む
const PATTERNS_DIR = path.join(REPO_ROOT, 'plugins/smarthr-design-system/skills/design-pattern-guidelines/patterns');
const MANUAL_MAPPING_PATH = path.join(__dirname, 'mapping/component-dir-map.json');
const COVERAGE_BASELINE_PATH = path.join(__dirname, 'coverage-baseline.json');
const ESLINT_SNAPSHOT_PATH = path.join(__dirname, 'eslint-rules-snapshot.json');
const ESLINT_RULE_NAMES_PATH = path.join(REPO_ROOT, '.github/data/eslint-rule-names.txt');

async function main() {
  console.log('📂 metadata.json を読み込み中…');
  assertSmarthrUiVersionMatchesRoot(REPO_ROOT);
  const publicExports = loadPublicExports();
  console.log(`   ${publicExports.size} 個の public named exports を取得`);
  const rawGroups = addAliasGroups(parseMetadata(publicExports), loadPublicExportAliases(), DESIGN_SYSTEM_DIR);

  console.log('🧬 relatedComponents 宣言を集約中…');
  const relatedSkills = collectRelatedComponents(DESIGN_SYSTEM_DIR);
  console.log(`   ${relatedSkills.size} 件の relatedComponents 宣言を検出`);

  const relatedNames = new Set(relatedSkills.keys());
  const pageGroups = regroupByPropsTable(rawGroups, collectPropsTablePages(DESIGN_SYSTEM_DIR), relatedNames);
  const groups = autoSplitGroups(pageGroups, relatedNames, DESIGN_SYSTEM_DIR);
  console.log(`   ${groups.size} コンポーネントグループを検出`);

  console.log('🌐 eslint-plugin-smarthr ルール README を読み込み中…（コミット済みスナップショット優先）');
  const rules = await fetchEslintRules(ESLINT_SNAPSHOT_PATH, ESLINT_RULE_NAMES_PATH);
  console.log(`   ${rules.length} ルールを取得`);

  const allDisplayNames = new Set<string>();
  for (const group of groups.values()) {
    for (const name of group.displayNames) allDisplayNames.add(name);
  }
  const componentRuleMap = buildComponentRuleMap(rules, allDisplayNames);
  console.log(`   ${componentRuleMap.size} コンポーネントを eslint ルールに紐付け`);

  console.log('🗺️  デザインシステムディレクトリのマッピング構築中…');
  const manualMappings = loadManualMappings(MANUAL_MAPPING_PATH);
  const dirMapping = buildDirMapping([...groups.keys()], DESIGN_SYSTEM_DIR, manualMappings);
  console.log(`   ${dirMapping.size}/${groups.size} を design-system dir に対応付け`);

  const rawCoverageReport = validateCoverage({
    groups,
    dirMapping,
    designSystemDir: DESIGN_SYSTEM_DIR,
    inheritedNames: new Set(relatedSkills.keys()),
    relatedSkills,
    publicExports,
  });
  const coverageBaseline = loadCoverageBaseline(COVERAGE_BASELINE_PATH);
  const coverageReport = applyCoverageBaseline(rawCoverageReport, coverageBaseline);
  printCoverageReport(coverageReport);

  const COMPONENT_GUIDELINES_DIR = path.join(OUTPUT_DIR, 'component-guidelines');
  const COMPONENTS_DIR = path.join(COMPONENT_GUIDELINES_DIR, 'components');
  fs.mkdirSync(COMPONENTS_DIR, { recursive: true });

  // 生成予定のドキュメントファイル名を先に計算し、古いファイルを削除する。
  const expectedDocFiles = new Set<string>();
  for (const dirName of groups.keys()) expectedDocFiles.add(toDocFileName(dirName));

  for (const existing of fs.readdirSync(COMPONENTS_DIR, { withFileTypes: true })) {
    if (!existing.isFile() || !existing.name.endsWith('.md')) continue;
    if (!expectedDocFiles.has(existing.name)) {
      console.log(`   🗑️  古いドキュメントファイルを削除: ${existing.name}`);
      fs.rmSync(path.join(COMPONENTS_DIR, existing.name), { force: true });
    }
  }

  const routerEntries: RouterEntry[] = [];
  const docUrls: DocUrlEntry[] = [];
  let generated = 0;
  let withLayer3 = 0;

  for (const [dirName, group] of groups) {
    const designSystemDirName = dirMapping.get(dirName);
    let indexInfo: IndexMdxInfo | null = null;
    let checklist = null;

    if (designSystemDirName) {
      const compDir = path.join(DESIGN_SYSTEM_DIR, designSystemDirName);
      indexInfo = parseIndexMdx(path.join(compDir, 'index.mdx'));
      checklist = parseChecklist(path.join(compDir, 'checklist.yaml'));
      if (checklist !== null) withLayer3++;
    } else if (relatedSkills.has(dirName)) {
      const rel = relatedSkills.get(dirName)!;
      indexInfo = {
        ...rel.parentInfo,
        title: rel.name,
        description: rel.description ?? rel.parentInfo.description,
        relatedComponents: [],
      };
      const parentDesignDirName = dirMapping.get(rel.parentName);
      if (parentDesignDirName) {
        const parentCompDir = path.join(DESIGN_SYSTEM_DIR, parentDesignDirName);
        checklist = parseChecklist(path.join(parentCompDir, 'checklist.yaml'));
        if (checklist !== null) withLayer3++;
      }
    }

    const eslintRulesSet = new Map<string, EslintRuleWithContent>();
    for (const displayName of group.displayNames) {
      const rules = componentRuleMap.get(displayName) ?? [];
      for (const rule of rules) {
        if (!eslintRulesSet.has(rule.name)) eslintRulesSet.set(rule.name, rule);
      }
    }
    const eslintRules = [...eslintRulesSet.values()];

    const content = renderSkill({ group, indexInfo, eslintRules, checklist, smarthrUiVersion: SMARTHR_UI_VERSION });
    const docFileName = toDocFileName(dirName);
    fs.writeFileSync(path.join(COMPONENTS_DIR, docFileName), content, 'utf-8');
    generated++;

    routerEntries.push({ group, indexInfo, designSystemDir: designSystemDirName });

    // 専用のページが無いもの（Th など）は relatedComponents を宣言した親のページを指す
    const pageDir = designSystemDirName ?? relatedSkills.get(dirName)?.parentDir;
    if (pageDir) {
      docUrls.push({ guide: `components/${docFileName}`, url: articlePathToUrl(`products/components/${pageDir}`) });
    }
  }

  console.log(`✅ ${generated} 個のコンポーネントドキュメントを生成（うち Layer 3 あり: ${withLayer3}）`);

  console.log('🧭 component-selector ドキュメントを生成中…');
  const routerPath = path.join(COMPONENT_GUIDELINES_DIR, 'component-selector.md');
  fs.writeFileSync(routerPath, renderRouterSkill(routerEntries, SMARTHR_UI_VERSION), 'utf-8');
  console.log(`   → ${path.relative(REPO_ROOT, routerPath)}`);

  // デザインパターンは Layer 3（checklist.yaml）のみを checklists/<slug>.md として生成する。
  // パターン本文（patterns/<slug>.mdx）は src/content へのシンボリックリンクのまま配布する。
  console.log('🧩 デザインパターンのチェックリストを生成中…');
  const PATTERN_CHECKLISTS_DIR = path.join(OUTPUT_DIR, 'design-pattern-guidelines/checklists');
  const patternChecklists = collectPatternChecklists(DESIGN_PATTERNS_DIR);
  fs.mkdirSync(PATTERN_CHECKLISTS_DIR, { recursive: true });

  const expectedPatternFiles = new Set(patternChecklists.map((p) => `${p.slug}.md`));
  for (const existing of fs.readdirSync(PATTERN_CHECKLISTS_DIR, { withFileTypes: true })) {
    if (!existing.isFile() || !existing.name.endsWith('.md')) continue;
    if (!expectedPatternFiles.has(existing.name)) {
      console.log(`   🗑️  古いチェックリストを削除: ${existing.name}`);
      fs.rmSync(path.join(PATTERN_CHECKLISTS_DIR, existing.name), { force: true });
    }
  }

  for (const pattern of patternChecklists) {
    if (!fs.existsSync(path.join(PATTERNS_DIR, `${pattern.slug}.mdx`))) {
      console.warn(
        `   ⚠️  patterns/${pattern.slug}.mdx のシンボリックリンクがありません。チェックリストから本文へのリンクが切れます`,
      );
    }
    fs.writeFileSync(path.join(PATTERN_CHECKLISTS_DIR, `${pattern.slug}.md`), renderPatternChecklist(pattern), 'utf-8');
  }
  console.log(`   ${patternChecklists.length} 件 → ${path.relative(REPO_ROOT, PATTERN_CHECKLISTS_DIR)}`);

  console.log('🔗 design-review の公式ドキュメント URL 対応表を生成中…');
  const patternDocUrls = collectPatternDocUrls(PATTERNS_DIR, ARTICLES_DIR);
  const docUrlsPath = path.join(OUTPUT_DIR, 'design-review/references/doc-urls.md');
  fs.mkdirSync(path.dirname(docUrlsPath), { recursive: true });
  fs.writeFileSync(docUrlsPath, renderDocUrls([...docUrls, ...patternDocUrls]), 'utf-8');
  console.log(
    `   ${docUrls.length} コンポーネント・${patternDocUrls.length} パターン → ${path.relative(REPO_ROOT, docUrlsPath)}`,
  );

  console.log('🎨 デザイントークンのガイドを生成中…');
  const tokensOutputDir = path.join(OUTPUT_DIR, 'design-token-guidelines/tokens');
  const tokenReferencesOutputDir = path.join(OUTPUT_DIR, 'design-token-guidelines/references');
  const tokenGuides = generateTokenGuides({
    articlesDir: ARTICLES_DIR,
    tokensOutputDir,
    referencesOutputDir: tokenReferencesOutputDir,
  });
  for (const { page, references, referencedPages } of tokenGuides) {
    console.log(`   ${page}${references ? ` ＋ ${references}（ほかのページから集めた基準: ${referencedPages} ページ）` : ''}`);
  }
  console.log(`   → ${path.relative(REPO_ROOT, tokensOutputDir)}、${path.relative(REPO_ROOT, tokenReferencesOutputDir)}`);

  console.log('🎨 Tailwind CSS のクラス名とトークンの対応表を生成中…');
  const tailwindPath = path.join(OUTPUT_DIR, 'design-token-guidelines/tailwind-classes.md');
  const tailwindSections = buildTailwindSections(
    loadPresetTheme(),
    collectTokenPages(ARTICLES_DIR).map((p) => ({
      slug: p.slug,
      names: extractTokenNames(p.source),
      values: extractTokenValues(p.source),
    })),
  );
  fs.writeFileSync(
    tailwindPath,
    `${TAILWIND_GENERATED_NOTICE}\n\n${renderTailwindClasses(tailwindSections, SMARTHR_UI_VERSION).trimEnd()}\n`,
    'utf-8',
  );
  console.log(`   → ${path.relative(REPO_ROOT, tailwindPath)}`);

  console.log('🎉 完了');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
