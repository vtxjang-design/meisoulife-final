"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n";
import {
  getBasicGardenCountMessage,
  getBasicGardenMeaningLine,
  getBasicGardenVisualModel
} from "@/lib/basic-home-entry";
import {
  getNextBasicGardenChange,
  resolveTodayGardenState,
  type BasicGardenGrowthMoment
} from "@/lib/basic-garden-v1";
type BasicHomeProps = {
  cumulativeVisitDays?: number;
  cumulativeRecoveryRecords?: number;
  todayDistinctGateCount?: number;
  gardenGrowthMoment?: BasicGardenGrowthMoment | null;
  gardenStatus?: "loading" | "ready" | "error";
  onGardenRetry?: () => void;
};

function formatEnglishOrdinal(value: number) {
  const finalTwoDigits = value % 100;
  if (finalTwoDigits >= 11 && finalTwoDigits <= 13) return `${value}th`;

  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

const pageCopy = {
  jp: {
    badge: "BASIC RHYTHM",
    title: "今日のリズムを、\nひとつ選びましょう。",
    body: "朝・昼・夜。今の自分に合う扉から。",
    gatesTitle: "TODAY'S RHYTHM",
    gatesBody: "今日の扉を選びます",
    gardenLabel: "私のリカバリーガーデン",
    gardenHeadline: "今日までの回復が、\nここに静かに残っています。",
    gardenBody: "記録されている回復だけを、静かに表示しています。",
    gardenLoading: "ガーデンの記録を読み込んでいます...",
    gardenUnavailable: "ガーデンの記録を読み込めませんでした。少し時間を置いて、もう一度お試しください。",
    gardenRetry: "再試行",
    todayResting: "今日の庭は、あなたのリズムを静かに待っています。",
    todayFirst: "最初の回復の光が、庭に届きました。",
    todaySecond: "今日、あなたのリズムがゆっくり戻っています。",
    todayComplete: "今日の回復は、ひとつの光としてここに残っています。",
    growthMoment: (count: number) => `${count}回目の回復が、あなたの庭に残りました。`,
    nextChange: (remaining: number) => `次の変化まで、あと${remaining}つの回復。`,
    finalStage: "この庭は、これまでの回復を静かに抱いています。",
    todayStateLabel: "今日の回復の光",
    currentDayLabel: "累計訪問日数",
    sessionCountLabel: "累計回復記録",
    recommendationLabel: "TODAY'S GATE",
    recommendationTitle: "今日、どの扉に入りますか？",
    recommendationBody: "今の時間帯に合う扉へ、そのまま静かに入れます。",
    recommendationSourceFallback: "最初の入口として Morning Gate を表示しています。",
    recommendationBadge: "今のおすすめ",
    gateSummaries: {
      morning: "一日をやわらかく始めたいとき",
      daytime: "集中や緊張を少し戻したいとき",
      evening: "一日を静かに手放したいとき"
    },
    enter: "この扉へ",
    movingToGate: "次へ進んでいます…",
    membershipTitle: "Membership",
    currentPlan: "Current Plan",
    subscriptionStatus: "Subscription Status",
    nextBillingDate: "次回決済日",
    billingHelper: "詳しい請求情報はStripeで確認できます",
    manageMembership: "管理",
    openingPortal: "Opening...",
    noBillingDate: "--",
    unknownStatus: "Unknown",
    membershipError: "メンバーシップ管理ページを開けませんでした",
    komeiEyebrow: "OPTIONAL DEEPENING PROGRAM",
    komeiTitle: "光明チャクラコース",
    komeiLead: "自分自身と、より深く向き合うための3か月プログラムです。",
    komeiDetails: "詳しく見る",
    komeiBody: "マインドフリー瞑想と光明セッションを通して、自分の内面を見つめる時間をつくります。",
    komeiDurationLabel: "期間",
    komeiDuration: "3か月",
    komeiMethodLabel: "方法",
    komeiMethod: "オンライン・対面",
    komeiPriceLabel: "料金",
    komeiPrice: "133,000円",
    komeiContentLabel: "内容",
    komeiContent: "マインドフリー・光明セッション",
    komeiOperator: "共同運営：MeisoLife・ILCHI Brain Yoga",
    komeiOptional: "参加は自由です。MeisoLife BASICとは別料金の特別プログラムです。",
    komeiConsultation: "内容や日程について知りたい方には、無料個別相談で詳しくご案内します。",
    komeiDisclaimer: "特定の健康改善や心理的変化を保証するものではありません。支払方法、キャンセル・返金条件は、お申し込み前にご確認ください。"
  },
  kr: {
    badge: "BASIC RHYTHM",
    title: "오늘의 리듬을,\n하나 선택해보세요.",
    body: "아침·낮·밤. 지금의 나에게 맞는 문부터.",
    gatesTitle: "TODAY'S RHYTHM",
    gatesBody: "오늘의 문을 선택하세요",
    gardenLabel: "나의 리커버리 가든",
    gardenHeadline: "오늘까지의 회복이,\n여기에 조용히 남아 있습니다.",
    gardenBody: "이미 기록된 회복만 조용히 보여줍니다.",
    gardenLoading: "가든 기록을 불러오고 있습니다...",
    gardenUnavailable: "가든 기록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    gardenRetry: "다시 시도",
    todayResting: "오늘의 가든은 당신의 리듬을 조용히 기다리고 있습니다.",
    todayFirst: "첫 번째 회복의 빛이 가든에 닿았습니다.",
    todaySecond: "오늘 당신의 리듬이 천천히 돌아오고 있습니다.",
    todayComplete: "오늘의 회복은 하나의 빛으로 여기에 남아 있습니다.",
    growthMoment: (count: number) => `${count}번째 회복이 당신의 가든에 남았습니다.`,
    nextChange: (remaining: number) => `다음 변화까지 회복 ${remaining}번이 남아 있습니다.`,
    finalStage: "이 가든은 지금까지의 회복을 조용히 품고 있습니다.",
    todayStateLabel: "오늘의 회복 빛",
    currentDayLabel: "누적 방문일",
    sessionCountLabel: "누적 회복 기록",
    recommendationLabel: "TODAY'S GATE",
    recommendationTitle: "오늘, 어떤 문으로 들어갈까요?",
    recommendationBody: "지금 시간대에 맞는 문으로 바로 조용히 들어갈 수 있습니다.",
    recommendationSourceFallback: "첫 입구로 Morning Gate를 보여주고 있습니다.",
    recommendationBadge: "지금의 추천",
    gateSummaries: {
      morning: "하루를 조금 더 부드럽게 시작하고 싶을 때",
      daytime: "흐트러진 집중과 긴장을 잠시 되돌리고 싶을 때",
      evening: "하루를 조용히 내려놓고 싶을 때"
    },
    enter: "이 문으로",
    movingToGate: "다음으로 이동하고 있습니다…",
    membershipTitle: "멤버십 관리",
    currentPlan: "현재 플랜",
    subscriptionStatus: "구독 상태",
    nextBillingDate: "다음 결제일",
    billingHelper: "자세한 청구 정보는 Stripe에서 확인할 수 있습니다",
    manageMembership: "관리",
    openingPortal: "여는 중...",
    noBillingDate: "--",
    unknownStatus: "Unknown",
    membershipError: "멤버십 관리 페이지를 열 수 없습니다",
    komeiEyebrow: "선택형 심화 프로그램",
    komeiTitle: "광명 차크라 코스",
    komeiLead: "자신과 더 깊이 마주하기 위한 3개월 프로그램입니다.",
    komeiDetails: "자세히 보기",
    komeiBody: "마인드프리 명상과 광명 세션을 통해 자신의 내면을 바라보는 시간을 만듭니다.",
    komeiDurationLabel: "기간",
    komeiDuration: "3개월",
    komeiMethodLabel: "방식",
    komeiMethod: "온라인·대면",
    komeiPriceLabel: "비용",
    komeiPrice: "133,000엔",
    komeiContentLabel: "내용",
    komeiContent: "마인드프리·광명 세션",
    komeiOperator: "공동 운영: MeisoLife·ILCHI Brain Yoga",
    komeiOptional: "참여는 자유이며 MeisoLife BASIC과 별도 비용의 특별 프로그램입니다.",
    komeiConsultation: "내용과 일정은 무료 개별상담에서 자세히 안내합니다.",
    komeiDisclaimer: "특정한 건강 개선이나 심리적 변화를 보장하지 않습니다. 결제, 취소 및 환불 조건은 신청 전에 확인해 주세요."
  },
  en: {
    badge: "BASIC RHYTHM",
    title: "Choose one rhythm\nfor today.",
    body: "Morning, daytime, or evening—begin with the door that fits you now.",
    gatesTitle: "TODAY'S RHYTHM",
    gatesBody: "Choose today’s door",
    gardenLabel: "MY RECOVERY GARDEN",
    gardenHeadline: "Your recorded recovery\nis resting here, quietly.",
    gardenBody: "This view quietly shows only recovery already recorded in your account.",
    gardenLoading: "Loading your Garden progress...",
    gardenUnavailable: "We could not load your Garden progress. Please try again in a moment.",
    gardenRetry: "Try again",
    todayResting: "Your Garden is quietly waiting for your rhythm today.",
    todayFirst: "The first light of recovery has reached your Garden.",
    todaySecond: "Your rhythm is slowly returning today.",
    todayComplete: "Today’s recovery remains here as a light.",
    growthMoment: (count: number) => `Your ${formatEnglishOrdinal(count)} recovery now lives in your Garden.`,
    nextChange: (remaining: number) => `${remaining} more ${remaining === 1 ? "recovery" : "recoveries"} until the next change.`,
    finalStage: "Your Garden quietly holds the recovery already living here.",
    todayStateLabel: "Today’s recovery lights",
    currentDayLabel: "Visit days",
    sessionCountLabel: "Cumulative recovery records",
    recommendationLabel: "TODAY'S GATE",
    recommendationTitle: "Which gate will you enter today?",
    recommendationBody: "Enter the gate that fits this part of your day, without extra steps.",
    recommendationSourceFallback: "Morning Gate is shown as the first steady starting point.",
    recommendationBadge: "Recommended now",
    gateSummaries: {
      morning: "When you want to begin the day more gently",
      daytime: "When you want to restore focus and release tension",
      evening: "When you want to quietly let go of the day"
    },
    enter: "Enter this gate",
    movingToGate: "Moving to the next step…",
    membershipTitle: "Membership",
    currentPlan: "Current Plan",
    subscriptionStatus: "Subscription Status",
    nextBillingDate: "Next Payment Date",
    billingHelper: "Detailed billing information is available in Stripe",
    manageMembership: "Manage",
    openingPortal: "Opening...",
    noBillingDate: "--",
    unknownStatus: "Unknown",
    membershipError: "We could not open the membership management page",
    komeiEyebrow: "OPTIONAL DEEPENING PROGRAM",
    komeiTitle: "Komei Chakra Course",
    komeiLead: "A three-month program for meeting yourself more deeply.",
    komeiDetails: "View details",
    komeiBody: "Mind Free meditation and Komei sessions create space to gently explore your inner life.",
    komeiDurationLabel: "Duration",
    komeiDuration: "3 months",
    komeiMethodLabel: "Format",
    komeiMethod: "Online and in person",
    komeiPriceLabel: "Fee",
    komeiPrice: "¥133,000",
    komeiContentLabel: "Includes",
    komeiContent: "Mind Free and Komei sessions",
    komeiOperator: "Jointly offered by MeisoLife and ILCHI Brain Yoga",
    komeiOptional: "Participation is optional. This program is separate from the MeisoLife BASIC membership fee.",
    komeiConsultation: "A free individual consultation is available for details about the program and schedule.",
    komeiDisclaimer: "This program does not guarantee specific health or psychological outcomes. Please confirm payment, cancellation, and refund terms before applying."
  }
} as const;

function resolveLanguage(language: string) {
  if (language === "kr" || language === "en" || language === "jp") {
    return language;
  }

  return "jp";
}

export function BasicHome({
  cumulativeVisitDays = 0,
  cumulativeRecoveryRecords = 0,
  todayDistinctGateCount = 0,
  gardenGrowthMoment = null,
  gardenStatus = "ready",
  onGardenRetry
}: BasicHomeProps) {
  const { language } = useLanguage();
  const localizedLanguage = resolveLanguage(language);
  const copy = pageCopy[localizedLanguage];
  const gardenVisual = getBasicGardenVisualModel(cumulativeRecoveryRecords);
  const gardenMeaningLine = getBasicGardenMeaningLine(localizedLanguage);
  const gardenCountMessage = getBasicGardenCountMessage(localizedLanguage, cumulativeRecoveryRecords);
  const todayGarden = resolveTodayGardenState(todayDistinctGateCount);
  const nextGardenChange = getNextBasicGardenChange(cumulativeRecoveryRecords);
  const [growthMomentActive, setGrowthMomentActive] = useState(Boolean(gardenGrowthMoment));

  useEffect(() => {
    if (!gardenGrowthMoment) {
      return;
    }

    setGrowthMomentActive(true);
    const timeout = window.setTimeout(() => setGrowthMomentActive(false), 2600);

    return () => window.clearTimeout(timeout);
  }, [gardenGrowthMoment]);

  const todayGardenMessage =
    todayGarden.completedGateCount === 0
      ? copy.todayResting
      : todayGarden.completedGateCount === 1
        ? copy.todayFirst
        : todayGarden.completedGateCount === 2
          ? copy.todaySecond
          : copy.todayComplete;

  function renderGardenSvg(maxWidthClassName: string, glowClassName: string) {
    return (
      <div className={`relative mx-auto flex items-center justify-center ${maxWidthClassName} ${growthMomentActive ? "garden-growth-moment" : ""}`}>
        <div
          aria-hidden="true"
          className={`garden-glow pointer-events-none absolute inset-x-[14%] top-[14%] h-20 rounded-full bg-[radial-gradient(circle,rgba(127,255,212,0.16),transparent_68%)] blur-2xl ${glowClassName}`}
        />
        <div className="garden-plant-dance relative h-auto w-full origin-bottom">
          <svg
            aria-hidden="true"
            viewBox="0 0 280 220"
            className="relative h-auto w-full overflow-visible"
          >
            <defs>
              <linearGradient id="gardenSoil" x1="0%" x2="100%" y1="0%" y2="0%">
                <stop offset="0%" stopColor="rgba(33,56,83,0.92)" />
                <stop offset="55%" stopColor="rgba(15,39,64,0.98)" />
                <stop offset="100%" stopColor="rgba(8,26,44,0.95)" />
              </linearGradient>
              <linearGradient id="gardenStem" x1="0%" x2="0%" y1="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(93,171,152,0.18)" />
                <stop offset="100%" stopColor="rgba(154,236,215,0.84)" />
              </linearGradient>
              <radialGradient id="gardenLight" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(251,240,206,0.98)" />
                <stop offset="38%" stopColor="rgba(184,246,233,0.94)" />
                <stop offset="100%" stopColor="rgba(127,255,212,0.72)" />
              </radialGradient>
              <radialGradient id="gardenLightHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(214,244,235,0.24)" />
                <stop offset="100%" stopColor="rgba(214,244,235,0)" />
              </radialGradient>
            </defs>
            <ellipse
              cx="140"
              cy="184"
              rx="96"
              ry="28"
              fill="rgba(5,18,34,0.72)"
              className="garden-motion-root garden-ground-breathe garden-ground-shadow"
              style={{ transformOrigin: "140px 184px", transformBox: "fill-box" }}
            />
            <ellipse
              cx="140"
              cy="178"
              rx="102"
              ry="24"
              fill="url(#gardenSoil)"
              className="garden-motion-root garden-ground-breathe garden-ground-soil"
              style={{ transformOrigin: "140px 178px", transformBox: "fill-box", animationDelay: "0.35s" }}
            />
            <ellipse cx="140" cy="173" rx="10" ry="7" fill="rgba(216,192,138,0.44)" opacity={gardenVisual.hasRecordedRecovery ? 0.28 : 0.7} />
            <g className="garden-motion-root" style={{ transformOrigin: "140px 178px", transformBox: "fill-box" }}>
              <g
                className="garden-motion-root garden-stem-dance"
                style={{ transformOrigin: "140px 176px", transformBox: "fill-box", animationDelay: "0.45s" }}
              >
                <path d="M140 176 C138 164 137 148 140 130" stroke="url(#gardenStem)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                {gardenVisual.showStemGrowth ? (
                  <path d="M140 130 C142 116 145 102 148 90" stroke="url(#gardenStem)" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.92" />
                ) : null}
              </g>
              <g
                className="garden-motion-root garden-branch-left-dance"
                style={{ transformOrigin: "140px 158px", transformBox: "fill-box", animationDelay: "-0.5s" }}
              >
                <path d="M140 158 C126 154 116 146 110 132" stroke="url(#gardenStem)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d="M138 136 C124 130 114 118 108 104" stroke="url(#gardenStem)" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.9" />
                {gardenVisual.showBroaderBranches ? (
                  <path d="M132 120 C120 112 111 100 108 88" stroke="url(#gardenStem)" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.82" />
                ) : null}
              </g>
              <g
                className="garden-motion-root garden-branch-right-dance"
                style={{ transformOrigin: "141px 149px", transformBox: "fill-box", animationDelay: "0.9s" }}
              >
                <path d="M141 149 C157 143 170 132 176 116" stroke="url(#gardenStem)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d="M142 128 C155 122 164 112 170 100" stroke="url(#gardenStem)" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.9" />
                {gardenVisual.showExtraBranching ? (
                  <path d="M156 116 C169 110 178 100 182 88" stroke="url(#gardenStem)" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.82" />
                ) : null}
              </g>
              {gardenVisual.showLeafGlow ? (
                <>
                  <ellipse cx="112" cy="131" rx="8" ry="12" fill="rgba(156,236,214,0.24)" transform="rotate(-24 112 131)" />
                  <ellipse cx="176" cy="116" rx="8" ry="12" fill="rgba(156,236,214,0.24)" transform="rotate(22 176 116)" />
                </>
              ) : null}
              {gardenVisual.showMatureCanopy ? (
                <>
                  <ellipse cx="106" cy="103" rx="9" ry="13" fill="rgba(156,236,214,0.28)" transform="rotate(-30 106 103)" />
                  <ellipse cx="171" cy="100" rx="9" ry="13" fill="rgba(156,236,214,0.28)" transform="rotate(28 171 100)" />
                  <ellipse cx="148" cy="88" rx="10" ry="14" fill="rgba(173,244,226,0.24)" transform="rotate(10 148 88)" />
                </>
              ) : null}
              {gardenVisual.showGroundAfterglow ? (
                <ellipse
                  cx="140"
                  cy="178"
                  rx={gardenVisual.showGroundPresence ? 122 : 110}
                  ry={gardenVisual.showGroundPresence ? 31 : 27}
                  fill="rgba(216,192,138,0.09)"
                  className="garden-motion-root garden-ground-breathe"
                  style={{ transformOrigin: "140px 178px", transformBox: "fill-box", animationDelay: "0.7s" }}
                />
              ) : null}
              {gardenVisual.showMatureGlow ? (
                <ellipse
                  cx="144"
                  cy="112"
                  rx="54"
                  ry="38"
                  fill="rgba(127,255,212,0.08)"
                  className="garden-glow"
                />
              ) : null}
              {gardenVisual.showFirstFlower ? (
                <g className="garden-motion-root garden-light-breathe" style={{ transformOrigin: "149px 86px", transformBox: "fill-box", animationDelay: "0.4s" }}>
                  <circle cx="149" cy="86" r="5.5" fill="rgba(244,234,209,0.92)" />
                  <circle cx="143.5" cy="86" r="3.4" fill="rgba(216,192,138,0.72)" />
                  <circle cx="154.5" cy="86" r="3.4" fill="rgba(216,192,138,0.72)" />
                  <circle cx="149" cy="80.5" r="3.4" fill="rgba(216,192,138,0.72)" />
                  <circle cx="149" cy="91.5" r="3.4" fill="rgba(216,192,138,0.72)" />
                </g>
              ) : null}
              {gardenVisual.showSecondFlower ? (
                <g className="garden-motion-root garden-light-breathe" style={{ transformOrigin: "108px 94px", transformBox: "fill-box", animationDelay: "1.1s" }}>
                  <circle cx="108" cy="94" r="5" fill="rgba(244,234,209,0.88)" />
                  <circle cx="103" cy="94" r="3" fill="rgba(127,255,212,0.68)" />
                  <circle cx="113" cy="94" r="3" fill="rgba(127,255,212,0.68)" />
                  <circle cx="108" cy="89" r="3" fill="rgba(127,255,212,0.68)" />
                  <circle cx="108" cy="99" r="3" fill="rgba(127,255,212,0.68)" />
                </g>
              ) : null}
              {gardenVisual.showSixMonthDetail ? (
                <g className="garden-motion-root garden-light-breathe" style={{ transformOrigin: "186px 76px", transformBox: "fill-box", animationDelay: "1.8s" }}>
                  <path d="M186 68 L188 74 L194 76 L188 78 L186 84 L184 78 L178 76 L184 74 Z" fill="rgba(244,234,209,0.86)" />
                </g>
              ) : null}
              {gardenVisual.marks.map((mark, index) => (
                <g
                  key={`${mark.x}-${mark.y}-${index}`}
                  className="garden-motion-root garden-light-breathe"
                  style={{
                    animationDelay: `${index * 0.85}s`,
                    animationDuration: `${4.8 + index * 1.15}s`,
                    transformOrigin: `${mark.x}px ${mark.y}px`,
                    transformBox: "fill-box"
                  } as CSSProperties}
                >
                  <path
                    d={`M${mark.anchorX} ${mark.anchorY} Q${(mark.anchorX + mark.x) / 2} ${(mark.anchorY + mark.y) / 2 + 3} ${mark.x} ${mark.y + 1}`}
                    stroke="rgba(154,236,215,0.32)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle
                    cx={mark.x}
                    cy={mark.y}
                    r={mark.radius + 6}
                    fill="url(#gardenLightHalo)"
                  />
                  <circle
                    cx={mark.x}
                    cy={mark.y}
                    r={mark.radius}
                    fill="url(#gardenLight)"
                  />
                  <circle cx={mark.x} cy={mark.y} r={Math.max(1.8, mark.radius - 2.2)} fill="rgba(250,250,244,0.92)" opacity="0.7" />
                </g>
              ))}
            </g>
          </svg>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[9%] left-1/2 flex -translate-x-1/2 gap-2">
          {[0, 1, 2].map((light) => (
            <span
              key={light}
              className={`h-2.5 w-2.5 rounded-full border transition duration-500 motion-reduce:transition-none ${
                light < todayGarden.completedGateCount
                  ? "border-[rgba(225,249,235,0.72)] bg-[rgba(154,236,215,0.92)] shadow-[0_0_14px_rgba(154,236,215,0.8)]"
                  : "border-white/15 bg-white/[0.04]"
              } ${growthMomentActive && light === 2 ? "garden-growth-light" : ""}`}
            />
          ))}
        </div>
      </div>
    );
  }
  return (
    <section data-basic-garden-only className="space-y-5 sm:space-y-9">
      {gardenStatus !== "ready" ? (
        <section
          data-basic-garden-unavailable={gardenStatus}
          role={gardenStatus === "error" ? "alert" : "status"}
          className="rounded-[24px] border border-gold/30 bg-[#09131d]/84 px-5 py-5 text-sm text-white/82"
        >
          <p>{gardenStatus === "error" ? copy.gardenUnavailable : copy.gardenLoading}</p>
          {gardenStatus === "error" && onGardenRetry ? (
            <button
              type="button"
              className="mt-3 rounded-full border border-gold/45 px-3 py-1.5 text-xs font-semibold text-gold transition hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              onClick={onGardenRetry}
            >
              {copy.gardenRetry}
            </button>
          ) : null}
        </section>
      ) : (
        <section
          data-basic-garden
          className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(127,255,212,0.09),transparent_36%),radial-gradient(circle_at_78%_16%,rgba(216,192,138,0.12),transparent_32%),linear-gradient(180deg,rgba(9,34,59,0.78),rgba(7,27,50,0.90)_54%,rgba(5,18,34,0.97))] px-4 py-3.5 shadow-[0_24px_72px_rgba(0,0,0,0.16)] sm:px-6 sm:py-[1.375rem]"
        >
        <div className="flex flex-col gap-2.5 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-5">
          <div className="order-1">
            <div className="flex items-start justify-between gap-3 lg:hidden">
              <p className="min-w-0 flex-1 whitespace-nowrap pt-1 text-[11px] uppercase tracking-[0.22em] text-[rgba(127,255,212,0.64)]">{copy.gardenLabel}</p>
              <div className="w-[clamp(8.85rem,40vw,10.9rem)] shrink-0">
                {renderGardenSvg("w-[clamp(8.85rem,40vw,10.9rem)] max-w-[10.9rem]", "inset-x-[8%] top-[8%] h-[4.8rem] blur-[26px]")}
              </div>
            </div>
            <p className="hidden text-xs uppercase tracking-[0.28em] text-[rgba(127,255,212,0.64)] lg:block">{copy.gardenLabel}</p>
            <h1 className="mt-2 whitespace-pre-line font-serif text-[1.3rem] leading-[1.16] text-[rgba(244,250,255,0.95)] sm:text-[1.72rem] lg:text-[2rem]">
              {copy.gardenHeadline}
            </h1>
            <p className="mt-2 hidden max-w-xl text-[13px] leading-5.5 text-[rgba(233,242,248,0.72)] lg:block lg:text-[0.97rem] lg:leading-6">{copy.gardenBody}</p>
            <div className="mt-2 space-y-1.5 sm:space-y-2 lg:mt-3">
              <p className="text-[13px] leading-5 text-[rgba(214,244,235,0.82)] sm:text-sm sm:leading-6">{todayGardenMessage}</p>
              <p className="hidden text-[13px] leading-5 text-[rgba(233,242,248,0.56)] sm:text-sm sm:leading-6 lg:block">{gardenMeaningLine}</p>
              <p className="hidden text-[13px] leading-5 text-[rgba(233,242,248,0.56)] sm:text-sm sm:leading-6 lg:block">{gardenCountMessage}</p>
              <p className="text-[12px] leading-5 text-[rgba(233,242,248,0.52)] sm:text-[13px]">
                {nextGardenChange ? copy.nextChange(nextGardenChange.remainingCount) : copy.finalStage}
              </p>
            </div>
            {growthMomentActive && gardenGrowthMoment ? (
              <p role="status" aria-live="polite" className="mt-2 text-[13px] leading-5 text-[rgba(244,231,192,0.92)] sm:text-sm">
                {copy.growthMoment(gardenGrowthMoment.checkInCount)}
              </p>
            ) : null}
            <div className="mt-2.5 rounded-[15px] border border-white/[0.07] bg-white/[0.018] lg:mt-3 lg:w-fit lg:min-w-[29rem]">
              <div className="grid min-h-[66px] grid-cols-2 md:min-h-[60px] lg:min-h-[58px] lg:grid-cols-[minmax(0,14.5rem)_minmax(0,14.5rem)]">
                <div className="flex min-w-0 flex-col justify-center px-3 py-[10px] sm:px-4 sm:py-[11px] lg:px-5 lg:py-3">
                  <p className="text-[0.67rem] uppercase tracking-[0.17em] text-[rgba(233,242,248,0.42)]">{copy.currentDayLabel}</p>
                  <p className="mt-1 text-[1.08rem] font-semibold leading-none text-[rgba(244,250,255,0.94)] sm:mt-1.5 sm:text-[1.42rem] lg:text-[1.3rem]">{cumulativeVisitDays}</p>
                </div>
                <div className="flex min-w-0 flex-col justify-center border-l border-white/[0.05] px-3 py-[10px] sm:px-4 sm:py-[11px] lg:px-5 lg:py-3">
                  <p className="text-[0.67rem] uppercase tracking-[0.17em] text-[rgba(233,242,248,0.42)]">{copy.sessionCountLabel}</p>
                  <p className="mt-1 text-[1.08rem] font-semibold leading-none text-[rgba(244,250,255,0.94)] sm:mt-1.5 sm:text-[1.42rem] lg:text-[1.3rem]">{cumulativeRecoveryRecords}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-2 hidden lg:block">
            {renderGardenSvg("max-w-[18.95rem] lg:max-w-none", "sm:inset-x-[10%] sm:top-[10%] sm:h-32 sm:blur-3xl")}
          </div>
        </div>
        <span className="sr-only">{`${copy.todayStateLabel}: ${todayGarden.completedGateCount} of 3. ${todayGardenMessage} ${copy.sessionCountLabel}: ${gardenVisual.recordedCheckIns}. ${gardenCountMessage}`}</span>
        </section>
      )}
    </section>
  );
}
