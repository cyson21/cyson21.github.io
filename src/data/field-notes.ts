import narratives from './professional-case-narratives.json';

interface Flow {
  label?: string;
  steps: readonly string[];
}
interface CaseDisplay {
  anchor: string;
  slug: string;
  title: string;
  titleParts?: readonly [string, string];
  summary?: string;
  context?: string;
  category: string;
  flowTitle: string;
  flows: readonly Flow[];
}

const retainedCases: readonly CaseDisplay[] = [
  {
    anchor: 'work-policy',
    slug: 'settings-state',
    title: '작업이 시작된 뒤에도 저장되던 설정',
    summary: '설정 화면을 열어둔 사이 작업이 시작된 경우, 서버에서 저장 직전에 작업 이력을 다시 확인해 변경을 막았습니다.',
    category: '상태 검증 · 데이터 갱신',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['최종 저장 요청', '서버에서 작업 이력 재조회', '작업이 시작됐으면 차단 · 아니면 저장'] }],
  },
  {
    anchor: 'work-identity',
    slug: 'group-records',
    title: '그룹별 사용자 조회·삭제 오류',
    titleParts: ['그룹별 사용자', '조회·삭제 오류'],
    summary: '한 사용자가 여러 그룹에 속해도 그룹마다 별도 기록으로 조회하고, 선택한 그룹의 기록만 삭제하도록 기준을 맞췄습니다.',
    context: '한 사용자가 여러 그룹에 속할 수 있었지만 사용자 ID만 비교해 서로 다른 그룹의 기록을 같은 것으로 처리했습니다. 그 결과 삭제 대상이 누락됐고, 조회 목록과 화면에 표시되는 총건수에도 서로 다른 필터가 적용됐습니다.',
    category: '데이터 모델링 · QueryDSL',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['사용자 ID + 그룹 유형', '그룹별 조회·선택 삭제', '목록과 총건수에 공통 필터'] }],
  },
];

const allNarratives = [...narratives.sheets.flatMap(({ cases }) => cases), narratives.messaging];

function readNarrative(anchor: string) {
  const narrative = allNarratives.find((item) => item.anchor === anchor);
  if (!narrative) throw new Error('Missing public case: ' + anchor);
  return narrative;
}

const retainedFieldNotes = retainedCases.map((display) => {
  const narrative = readNarrative(display.anchor);
  return {
    ...narrative,
    ...display,
    path: `/field-notes/${display.slug}/`,
  };
});

interface FeaturedCase {
  slug: string;
  title: string;
  summary: string;
  context?: string;
  action?: string;
  result: string;
  category: string;
  verification: string;
  flows: readonly Flow[];
}

const featuredCases: readonly FeaturedCase[] = [
  {
    slug: "order-payment",
    title: "주문·결제 동시성 제어",
    summary: "결제에 필요한 주문 정보가 저장되기 전에 결제 처리가 시작되는 문제를 해결하기 위해, 주문 정보가 저장된 뒤에 결제를 시작하도록 순서를 바꿨습니다.",
    context: "동시에 구매 요청이 들어오면 주문 처리 과정에서 락 경합이 발생했습니다. 또한 결제에 필요한 요청 상태가 커밋되기 전에 결제 로직이 실행되는 문제가 QA 과정에서 확인되었습니다.",
    action: "주문 단위로 분산락을 적용하고, 결제에 필요한 요청 상태가 먼저 커밋되도록 트랜잭션 경계를 조정했습니다. 락을 잡지 못하면 정해진 횟수만 다시 시도하고, 이미 결제된 주문은 건너뛰도록 했습니다.",
    result: "주문 처리와 결제 요청의 트랜잭션 경계를 재구성했습니다. 동시 요청, 재시도, 결제 복구 경로의 동작을 검증하기 위한 테스트 케이스도 마련했습니다.",
    category: "동시성 · 트랜잭션",
    flows: [{ steps: ["주문별로 동시 요청 제어","결제에 필요한 요청 상태 먼저 커밋","결제 요청 및 완료 주문 재처리 방지"] }],
    verification: readNarrative('work-purchase').verification,
  },
  {
    slug: "batch-operations",
    title: "고객사별 배치 중복 제어와 누락 감지",
    summary: "Redis 분산락으로 배치 중복 실행을 제어하고, 고객사별 통계 갱신 방식과 실행 누락 감지 기능을 개선했습니다.",
    context: "다중 서버 환경에서 동일한 배치가 중복 실행되고, 고객사별 통계 처리 과정에서 락 경합과 데이터 갱신 충돌이 발생했습니다. 운영 로그와 DB 기록을 통해 락 미획득 및 배치 실행 누락 문제를 파악했습니다.",
    action: "Redis 분산락을 적용해 배치 중복 실행을 제어하고, 고객사별로 락 범위를 구분하며 배치마다 담당하는 통계 항목만 갱신하도록 변경했습니다. 후속 개선에서는 예정된 배치와 실제 실행 기록을 대조했습니다. 아예 시작하지 않은 작업과 시작했지만 결과가 돌아오지 않은 작업을 구분했습니다.",
    result: "분산락 적용과 고객사별 통계 갱신 로직의 변경을 코드로 확인했습니다. 고객사별 락 제어, 통계 갱신 및 실행 누락 감지 기능은 각 개선 단계의 테스트 실행 결과를 통해 개별적으로 검증했습니다.",
    category: "배치 운영 · Redis",
    flows: [{ steps: ["배치 중복 실행 제어","고객사별 예정과 실행 기록 대조","미실행과 결과 미수신 구분"] }],
    verification: "당시 운영 로그와 DB 기록에서 락 미획득과 실행 누락을 파악했습니다. 이후 배치별 락 설정, 고객사별 통계 갱신과 예정·실행 기록 대조 로직은 코드와 각 개선 단계의 테스트 실행 결과에서 확인했습니다. 운영 Slack 수신과 배포 후 효과는 확인 범위에 포함하지 않았습니다.",
  },
  {
    slug: "message-delivery",
    title: "메시지 발송 요청과 결과 분리",
    summary: "요청을 받으면 접수됐다고만 응답하고, 실제 발송 결과가 도착한 뒤 이력을 갱신하도록 바꿨습니다.",
    context: "대량 메시지 발송 시 서비스 간 응답 제한 시간을 초과하면, 실제 발송 여부와 시스템에 기록된 실패 상태가 일치하지 않는 문제가 발생했습니다.",
    action: "발송 요청을 큐에 비동기로 전달하고 별도의 결과 큐에서 발송 이력을 처리하도록 변경했습니다. 요청 접수는 HTTP 202로 응답하며, 결과 처리 중 발생하는 예외에는 제한적 재시도와 DLQ를 적용했습니다.",
    result: "요청 접수 단계에서 발송 성공 여부를 판정하지 않고, 별도로 전달되는 처리 결과를 기준으로 발송 이력을 갱신하는 구조를 구현했습니다.",
    category: "MSA · RabbitMQ",
    flows: [{ steps: ["발송 요청 접수","RabbitMQ로 요청과 결과 분리","결과를 기준으로 발송 이력 갱신"] }],
    verification: readNarrative('work-messaging').verification,
  },
  {
    slug: "elasticsearch-write",
    title: "Elasticsearch 쓰기 장애 대응",
    summary: "운영 중 발생한 Elasticsearch 쓰기 장애를 모니터링 알림으로 확인하고 디스크 공간을 확보해 쓰기 기능을 복구했습니다.",
    context: "Slack 알림을 받고 확인해 보니 디스크 공간이 부족해 새 데이터를 쓸 수 없었습니다.",
    result: "공간을 확보한 뒤 다시 저장되는 것을 확인했습니다.",
    category: "운영 장애 · Elasticsearch",
    verification: "공간 확보 후 쓰기가 복구됐다는 내용은 당시 대응 경험을 바탕으로 정리했습니다. 운영 로그 원본을 별도로 확보해 대조한 범위는 아닙니다.",
    flows: [{ steps: ["CloudWatch → AWS SNS → Slack","디스크 공간 확보","데이터 쓰기 복구 확인"] }],
  },
  {
    slug: "deployment-rollback",
    title: "AWS 배포 및 자동 롤백 운영",
    summary: "AWS CodeDeploy 기반 블루/그린 배포를 운영하고, 배포 실패 시 자동 롤백이 실행되는 흐름을 운영했습니다.",
    action: "CodeDeploy와 Auto Scaling이 연동된 블루/그린 배포 환경을 운영했습니다.",
    result: "새 인스턴스가 제대로 뜨는지 상태와 로그를 점검했고, 운영 배포가 실패했을 때 자동 롤백이 실행되는 것을 확인했습니다.",
    category: "AWS · CodeDeploy",
    verification: "배포 실패 시 자동 롤백이 실행됐다는 내용은 당시 운영에서 직접 확인한 경험을 바탕으로 정리했습니다. 배포 로그 원본을 별도로 확보해 대조한 범위는 아닙니다.",
    flows: [{ steps: ["CodeDeploy 블루/그린 배포","신규 인스턴스 상태 확인","배포 실패 시 자동 롤백"] }],
  },
];

export const fieldNotes = featuredCases.map((note) => ({
  ...note,
  flowTitle: note.slug === 'message-delivery' ? note.category : '처리 흐름',
  path: `/field-notes/${note.slug}/`,
}));

export const fieldNotePages = [...fieldNotes, ...retainedFieldNotes];
