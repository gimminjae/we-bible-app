// Keep stored actions and database values unchanged. Only localize response text.
// The client also recognizes these messages from earlier function versions.
export const readingErrors = {
  "다른 회원의 읽기표를 수정할 권한이 없습니다.":
    "You can’t edit another member’s chart.",
  "다른 곳에서 아바타가 변경됐습니다. 새로고침 후 다시 확인해 주세요.":
    "Your avatar changed elsewhere. Refresh to see the latest version.",
  "랜덤 꾸미기에 필요한 포인트가 부족합니다.":
    "You need more points to shuffle.",
  "구매 금액이 변경됐습니다. 새로고침 후 다시 확인해 주세요.":
    "The price changed. Refresh to check the total.",
  "보유 포인트가 부족합니다.": "You don’t have enough points.",
  "포인트 정산에 실패했습니다. 다시 시도해 주세요.":
    "Couldn’t update your balance. Please try again.",
  "보유 목록이 변경되었습니다. 다시 시도해 주세요.":
    "Your wardrobe changed. Please try again.",
  "변경 사유를 입력해 주세요.": "Enter a reason for the change.",
  "슈퍼 관리자만 데이터 권한을 변경할 수 있습니다.":
    "Only super admins can change data access.",
  "슈퍼 관리자 권한은 변경할 수 없습니다.":
    "Super admin permissions can’t be changed.",
  "권한이 이미 변경됐습니다. 새로고침 후 다시 시도해 주세요.":
    "Permissions changed elsewhere. Refresh and try again.",
  "현재 소속 회원을 다른 부서로 옮긴 후 보관하세요.":
    "Move current members to another department before archiving this one.",
  "먼저 연도를 개설해 주세요.": "Open the year first.",
  "관리자 변경은 공동체 대표만 가능합니다.":
    "Only the community owner can change admins.",
  "대표는 비활성화할 수 없습니다.": "The owner can’t be deactivated.",
  "동일 요청의 내용이 달라졌습니다.": "The request details have changed.",
  "미션 댓글 접근 권한이 없습니다.":
    "You don’t have access to mission comments.",
  "내가 쓴 댓글만 삭제할 수 있습니다.":
    "You can only delete your own comments.",
  "해당 날짜에 등록된 미션이 없습니다.":
    "No mission is scheduled for this date.",
  "마감된 연도입니다.": "This year is closed.",
  "읽기 계획이 바뀌었습니다. 본문을 다시 확인해 주세요.":
    "The plan changed. Check the passage again.",
  "미션 날짜가 지나 댓글 등록이 마감되었습니다. (한국 시간 기준)":
    "Comments closed at the end of the mission day (KST).",
  "슈퍼 관리자만 개인별 순위를 볼 수 있습니다.":
    "Only super admins can view individual rankings.",
  "댓글 집계 열람 권한이 없습니다.":
    "You don’t have access to reflection stats.",
  "부서 순위 열람 권한이 없습니다.":
    "You don’t have access to department rankings.",
  "월을 확인해 주세요.": "Check the month.",
  "미션 연도와 날짜를 확인해 주세요.": "Check the mission year and date.",
  "개설된 연도가 아닙니다.": "This year hasn’t been opened.",
  "요청한 정보를 찾을 수 없습니다.": "The requested information wasn’t found.",
  "이 읽기표에 접근할 수 없습니다.": "You don’t have access to this chart.",
  "접근 권한이 없습니다.": "You don’t have permission to do this.",
  "잘못된 요청입니다.": "Invalid request.",
  "로그인이 필요합니다.": "Please sign in.",
  "다시 로그인해 주세요.": "Please sign in again.",
  "한 번에 저장할 내용이 너무 많습니다.": "Too many changes to save at once.",
  "이 공동체의 성경읽기에 접근할 수 없습니다.":
    "You don’t have access to this community’s reading charts.",
  "이미 등록된 이름입니다.": "That name is already in use.",
  "입력한 값과 범위를 확인하세요.": "Check the values and ranges you entered.",
  "성경읽기를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.":
    "Couldn’t load Bible reading. Please try again later.",
  "계획 삭제는 슈퍼 관리자만 할 수 있습니다.":
    "Only super admins can delete plans.",
  "다른 사람이 계획을 변경했습니다. 새로고침 후 다시 확인해 주세요.":
    "Someone changed this plan. Refresh to see the latest version.",
  "이미 공통 계획을 사용 중입니다.": "You’re already using the shared plan.",
  "선택한 날짜가 현재 계획에 없습니다. 계획을 다시 확인해 주세요.":
    "The selected date isn’t in the current plan. Check the plan again.",
  "같은 연도에 하루 이상의 본문을 지정해 주세요.":
    "Assign a passage to at least one date in the same year.",
  "기존 날짜를 지우려면 슈퍼 관리자의 날짜 선택 삭제를 이용해 주세요.":
    "Only a super admin can remove existing dates using “Remove dates”.",
  "다른 곳에서 읽기표가 변경되었습니다. 새로고침 후 횟수를 확인해 주세요.":
    "Your chart changed elsewhere. Refresh to check the counts.",
  "차감할 장과 횟수를 확인해 주세요.":
    "Check the chapter and the number of readings to remove.",
  "같은 읽기표를 중복으로 지정할 수 없습니다.": "Select each chart only once.",
  "보관한 읽기표를 먼저 복원하세요.": "Restore the archived chart first.",
  "같은 날짜의 같은 책은 한 번에 선택해 주세요.":
    "Select all chapters from the same book and date together.",
  "읽기표와 같은 연도의 날짜를 선택하세요.":
    "Select a date in the chart’s year.",
  "장 범위를 확인해 주세요.": "Check the chapter range.",
} as const;

export function readingError(message: string, language: string) {
  return language === "en" && Object.hasOwn(readingErrors, message)
    ? readingErrors[message as keyof typeof readingErrors]
    : message;
}
