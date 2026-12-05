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

const displayOrder: readonly CaseDisplay[] = [
  {
    anchor: 'work-purchase',
    slug: 'order-payment',
    title: '결제 전에 주문 상태가 저장되지 않던 오류',
    summary: '결제가 먼저 실행돼 필요한 주문 상태를 읽지 못했습니다. 상태 저장이 끝난 뒤에 결제를 호출하도록 순서를 바꿨습니다.',
    category: '동시성 · 트랜잭션',
    flowTitle: '결제 요청 처리 순서',
    flows: [
      { label: '수정 전', steps: ['상태 저장 요청', '결제 호출', '상태 조회 실패'] },
      { label: '수정 후', steps: ['상태 저장 요청', '상태 커밋', '결제 호출'] },
    ],
  },
  {
    anchor: 'work-batch',
    slug: 'batch-operations',
    title: '정기 작업 중복 실행 방지와 누락 알림',
    summary: '여러 서버가 같은 정기 작업을 실행하지 않도록 분산락을 적용했습니다. 예정 목록과 실행 기록을 대조해, 시작하지 않은 작업과 결과가 오지 않은 작업을 구분했습니다.',
    category: '배치 운영 · Redis',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['고객사별 배치 예정 목록', '실제 실행 이력과 대조', '누락·미수신을 구분해 표시'] }],
  },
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
  {
    anchor: 'work-messaging',
    slug: 'message-delivery',
    title: '응답이 늦으면 실패로 표시되던 메시지 발송',
    summary: '응답이 5초 안에 오지 않으면 실제 발송 결과와 상관없이 실패로 기록했습니다. 요청 접수와 최종 발송 결과를 분리하는 작업에 참여했습니다.',
    category: '메시징 · RabbitMQ',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['요청 접수 · HTTP 202', 'RabbitMQ로 발송 처리', '별도 결과 큐로 최종 이력 갱신'] }],
  },
];

const allNarratives = [...narratives.sheets.flatMap(({ cases }) => cases), narratives.messaging];

export const fieldNotes = displayOrder.map((display) => {
  const narrative = allNarratives.find(({ anchor }) => anchor === display.anchor);
  if (!narrative) throw new Error(`Missing public case: ${display.anchor}`);
  return {
    ...narrative,
    ...display,
    path: `/field-notes/${display.slug}/`,
    evidencePath: `/portfolio/cases.html#${display.anchor}`,
  };
});
