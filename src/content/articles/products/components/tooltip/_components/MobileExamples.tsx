import {
  Button,
  Cluster,
  FaCircleInfoIcon,
  FaCirclePlusIcon,
  FaCloudArrowDownIcon,
  IntlProvider,
  SearchInput,
  Stack,
  Text,
  Tooltip,
} from 'smarthr-ui';

// 補足説明：Tooltip（Don't）
export const SupplementTooltip = () => (
  <Cluster inline align="center" gap={0.25}>
    <Text weight="bold">有給休暇の残日数</Text>
    <Tooltip message="前年度からの繰越分を含みます。" triggerType="icon">
      <FaCircleInfoIcon color="TEXT_GREY" alt="補足" />
    </Tooltip>
  </Cluster>
);

// 補足説明：常に表示（Do）
export const SupplementVisible = () => (
  <Stack gap={0.25}>
    <Text weight="bold">有給休暇の残日数</Text>
    <Text size="S" color="TEXT_GREY">
      前年度からの繰越分を含みます。
    </Text>
  </Stack>
);

// 補足説明：ボタンからダイアログで表示（Do）
export const SupplementDialogTrigger = () => (
  <Stack gap={0.5}>
    <Text weight="bold">設問1. 業務の進め方</Text>
    <div>
      <Button prefix={<FaCircleInfoIcon />}>選択肢の説明</Button>
    </div>
  </Stack>
);

// 省略テキスト：省略してTooltipで全文を表示（Don't）
export const EllipsisTooltip = () => (
  <div style={{ width: '100%' }}>
    <Text maxLines={{ max: 1, tooltip: true }}>2026年度 上期 人事評価（全社員対象・360度評価を含む）</Text>
  </div>
);

// 省略テキスト：折り返して全文を表示（Do）
export const EllipsisWrapped = () => <p>2026年度 上期 人事評価（全社員対象・360度評価を含む）</p>;

// アイコンボタン：アイコンのみ（Don't）
export const IconOnlyButton = () => (
  <Cluster>
    <Tooltip message="追加" type="label" triggerType="icon">
      <Button>
        <FaCirclePlusIcon />
      </Button>
    </Tooltip>
    <Tooltip message="ダウンロード" type="label" triggerType="icon">
      <Button>
        <FaCloudArrowDownIcon />
      </Button>
    </Tooltip>
  </Cluster>
);

// アイコンボタン：テキストラベルを併記（Do）
export const LabeledButton = () => (
  <Stack gap={0.5}>
    <Button wide prefix={<FaCirclePlusIcon />}>
      追加
    </Button>
    <Button wide prefix={<FaCloudArrowDownIcon />}>
      ダウンロード
    </Button>
  </Stack>
);

// 操作できない理由：disabledReason（Don't）
export const DisabledReasonTooltip = () => (
  <Button wide disabled disabledReason="承認者が設定されていないため申請できません。">
    申請
  </Button>
);

// 操作できない理由：常に表示（Do）
export const DisabledReasonVisible = () => (
  <Stack gap={0.5}>
    <Button wide disabled>
      申請
    </Button>
    <Text size="S" color="TEXT_GREY">
      承認者が設定されていないため申請できません。
    </Text>
  </Stack>
);

// 入力の補足：tooltipMessageだけ（Don't）
export const SearchHintTooltip = () => (
  <IntlProvider locale="ja">
    <SearchInput name="search_dont" tooltipMessage="氏名、社員番号で検索できます。" width="100%" />
  </IntlProvider>
);

// 入力の補足：テキストでも表示（Do）
export const SearchHintVisible = () => (
  <IntlProvider locale="ja">
    <Stack gap={0.25}>
      <SearchInput name="search_do" tooltipMessage="氏名、社員番号で検索できます。" width="100%" />
      <Text size="S" color="TEXT_GREY">
        氏名、社員番号で検索できます。
      </Text>
    </Stack>
  </IntlProvider>
);
