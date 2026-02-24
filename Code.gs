/**
 * ============================================================
 * 2026 AI지니어스 아카데미 - 접수 자동 답변 메일 시스템
 * ============================================================
 * 
 * 구글 폼 제출 시 자동으로 접수 확인 메일을 발송하고,
 * 구글 시트에 발송 이력을 기록합니다.
 * 
 * 관리자 메일: aigeniusacademy2026@gmail.com
 * ============================================================
 */

// ===================== 설정값 =====================
const CONFIG = {
  // 시트 열 인덱스 (1-based)
  COL_TEACHER_NAME: 9,    // I열: 지도교사 이름
  COL_TEACHER_EMAIL: 11,  // K열: 지도교사 이메일
  COL_SEND_TIME: 22,      // V열: 메일 발송 시간
  COL_SEND_STATUS: 23,    // W열: 발송 상태
  
  // 메일 설정
  EMAIL_SUBJECT: '[2026 AI지니어스 아카데미] 접수 완료 안내',
  SENDER_NAME: 'AI지니어스 아카데미 운영팀',
  
  // 시트 설정
  SHEET_NAME: '설문지 응답 1',  // 응답 시트 이름 (필요 시 수정)
  HEADER_ROW: 1                  // 헤더 행 번호
};

// ===================== 메인 트리거 함수 =====================

/**
 * 구글 폼 제출 시 자동 실행되는 트리거 함수
 * [설정 방법] 
 *  1. Apps Script 편집기 > 트리거(시계 아이콘) 클릭
 *  2. "+ 트리거 추가" 클릭
 *  3. 함수: onFormSubmit / 이벤트: 스프레드시트에서 / 유형: 양식 제출 시
 */
function onFormSubmit(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_NAME);
    
    if (!sheet) {
      // 시트 이름이 다를 경우 활성 시트 사용
      const activeSheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
      Logger.log('⚠️ 설정된 시트를 찾을 수 없어 활성 시트를 사용합니다: ' + activeSheet.getName());
      processRow(activeSheet, activeSheet.getLastRow());
      return;
    }
    
    const lastRow = sheet.getLastRow();
    processRow(sheet, lastRow);
    
  } catch (error) {
    Logger.log('❌ onFormSubmit 오류: ' + error.message);
  }
}

// ===================== 핵심 처리 함수 =====================

/**
 * 특정 행의 데이터를 읽어 메일 발송 및 상태 기록
 * @param {Sheet} sheet - 대상 시트
 * @param {number} row - 처리할 행 번호
 */
function processRow(sheet, row) {
  // 이미 발송된 행인지 확인
  const existingStatus = sheet.getRange(row, CONFIG.COL_SEND_STATUS).getValue();
  if (existingStatus === '발송 완료') {
    Logger.log('ℹ️ ' + row + '행: 이미 발송 완료된 건입니다.');
    return;
  }
  
  // 교사명, 이메일 추출
  const teacherName = sheet.getRange(row, CONFIG.COL_TEACHER_NAME).getValue();
  const teacherEmail = sheet.getRange(row, CONFIG.COL_TEACHER_EMAIL).getValue();
  
  // 데이터 유효성 검사
  if (!teacherName || !teacherEmail) {
    updateSheetStatus(sheet, row, '발송 실패', '교사명 또는 이메일이 비어있습니다');
    Logger.log('❌ ' + row + '행: 교사명 또는 이메일이 비어있습니다.');
    return;
  }
  
  // 이메일 형식 검사
  if (!isValidEmail(teacherEmail)) {
    updateSheetStatus(sheet, row, '발송 실패', '이메일 형식이 올바르지 않습니다: ' + teacherEmail);
    Logger.log('❌ ' + row + '행: 이메일 형식 오류 - ' + teacherEmail);
    return;
  }
  
  // 메일 발송
  try {
    sendConfirmationEmail(teacherName, teacherEmail);
    updateSheetStatus(sheet, row, '발송 완료', '');
    Logger.log('✅ ' + row + '행: 메일 발송 완료 - ' + teacherName + ' (' + teacherEmail + ')');
  } catch (error) {
    updateSheetStatus(sheet, row, '발송 실패', error.message);
    Logger.log('❌ ' + row + '행: 메일 발송 실패 - ' + error.message);
  }
}

// ===================== 메일 발송 함수 =====================

/**
 * 접수 확인 메일 발송
 * @param {string} teacherName - 지도교사 이름
 * @param {string} teacherEmail - 지도교사 이메일 주소
 */
function sendConfirmationEmail(teacherName, teacherEmail) {
  const htmlBody = getEmailTemplate(teacherName);
  
  GmailApp.sendEmail(teacherEmail, CONFIG.EMAIL_SUBJECT, '', {
    htmlBody: htmlBody,
    name: CONFIG.SENDER_NAME
  });
}

/**
 * HTML 메일 템플릿 생성
 * @param {string} teacherName - 지도교사 이름 (본문에 삽입)
 * @returns {string} HTML 형식의 메일 본문
 */
function getEmailTemplate(teacherName) {
  return `
  <div style="max-width: 600px; margin: 0 auto; font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; color: #333; line-height: 1.8;">
    
    <!-- 헤더 -->
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 22px; font-weight: 700;">
        🎓 2026 AI지니어스 아카데미
      </h1>
      <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0; font-size: 14px;">
        접수 완료 안내
      </p>
    </div>
    
    <!-- 본문 -->
    <div style="background: #ffffff; padding: 35px 30px; border: 1px solid #e8e8e8; border-top: none;">
      
      <p style="font-size: 16px; margin-bottom: 20px;">
        안녕하세요. <strong style="color: #667eea;">${teacherName}</strong>선생님
      </p>
      
      <p>AI지니어스 아카데미 운영팀입니다.</p>
      
      <p>제출해 주신 신청서가 <strong style="color: #27ae60;">정상적으로 접수</strong>되었습니다.</p>
      
      <!-- 안내 박스 -->
      <div style="background: #fff8e1; border-left: 4px solid #ffa726; padding: 15px 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
        <p style="margin: 0 0 8px 0; font-weight: 600; color: #e65100;">⚠️ 반드시 확인해 주세요</p>
        <p style="margin: 0; font-size: 14px; color: #555;">
          지도교사 신청 이후 <strong>학생 개별 정보가 모두 입력되지 않을 경우</strong>, 심사 대상에서 제외될 수 있으니 반드시 확인 부탁드립니다.<br>
          팀원이 3명인 경우, <strong>팀원 전원(3명)의 정보</strong>가 빠짐없이 입력되어야 정상 접수 처리됩니다.
        </p>
      </div>
      
      <!-- 합격 발표 일정 -->
      <div style="background: #f0f4ff; border-radius: 8px; padding: 20px; margin: 25px 0; text-align: center;">
        <p style="margin: 0 0 8px 0; font-size: 14px; color: #888;">📅 합격 발표 일정</p>
        <p style="margin: 0; font-size: 18px; font-weight: 700; color: #667eea;">
          2026년 3월 26일(목) 17:00 예정
        </p>
        <p style="margin: 8px 0 0 0; font-size: 13px; color: #999;">
          문자 개별 안내
        </p>
      </div>
      
      <p>프로그램에 관심을 갖고 참여해 주셔서 감사합니다.</p>
      
    </div>
    
    <!-- 푸터 -->
    <div style="background: #f8f9fa; padding: 20px 30px; border-radius: 0 0 12px 12px; border: 1px solid #e8e8e8; border-top: none; text-align: center;">
      <p style="margin: 0; font-size: 14px; font-weight: 600; color: #667eea;">
        AI지니어스 아카데미 운영팀 드림
      </p>
      <p style="margin: 8px 0 0 0; font-size: 12px; color: #aaa;">
        본 메일은 자동 발송 메일입니다.
      </p>
    </div>
    
  </div>
  `;
}

// ===================== 시트 상태 기록 함수 =====================

/**
 * 구글 시트 V/W열에 발송 상태 기록
 * @param {Sheet} sheet - 대상 시트
 * @param {number} row - 기록할 행 번호
 * @param {string} status - 발송 상태 ('발송 완료' 또는 '발송 실패')
 * @param {string} errorMsg - 에러 메시지 (성공 시 빈 문자열)
 */
function updateSheetStatus(sheet, row, status, errorMsg) {
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
  
  // V열: 발송 시간
  sheet.getRange(row, CONFIG.COL_SEND_TIME).setValue(now);
  
  // W열: 발송 상태
  const statusText = errorMsg ? status + ': ' + errorMsg : status;
  sheet.getRange(row, CONFIG.COL_SEND_STATUS).setValue(statusText);
}

// ===================== 유틸리티 함수 =====================

/**
 * 이메일 주소 유효성 검사
 * @param {string} email - 검사할 이메일 주소
 * @returns {boolean} 유효 여부
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).trim());
}

/**
 * 기존 미발송 건 일괄 처리 (수동 실행용)
 * 
 * [사용 방법]
 *  1. Apps Script 편집기에서 이 함수 선택
 *  2. ▶️ (실행) 버튼 클릭
 *  3. 최초 실행 시 권한 승인 필요
 */
function processExistingRows() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const lastRow = sheet.getLastRow();
  
  Logger.log('=== 기존 데이터 일괄 처리 시작 ===');
  Logger.log('처리 대상: ' + CONFIG.HEADER_ROW + '행 ~ ' + lastRow + '행');
  
  let successCount = 0;
  let failCount = 0;
  let skipCount = 0;
  
  for (let row = CONFIG.HEADER_ROW + 1; row <= lastRow; row++) {
    const existingStatus = sheet.getRange(row, CONFIG.COL_SEND_STATUS).getValue();
    
    if (existingStatus === '발송 완료') {
      skipCount++;
      continue;
    }
    
    processRow(sheet, row);
    
    // 결과 확인
    const newStatus = sheet.getRange(row, CONFIG.COL_SEND_STATUS).getValue();
    if (newStatus === '발송 완료') {
      successCount++;
    } else {
      failCount++;
    }
    
    // Gmail API 호출 제한 방지 (1초 대기)
    Utilities.sleep(1000);
  }
  
  Logger.log('=== 일괄 처리 완료 ===');
  Logger.log('✅ 성공: ' + successCount + '건');
  Logger.log('❌ 실패: ' + failCount + '건');
  Logger.log('⏭️ 건너뜀 (이미 발송): ' + skipCount + '건');
}

/**
 * V/W열 헤더 자동 추가
 * 헤더가 없을 경우 자동으로 추가합니다.
 */
function setupHeaders() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  const vHeader = sheet.getRange(CONFIG.HEADER_ROW, CONFIG.COL_SEND_TIME).getValue();
  const wHeader = sheet.getRange(CONFIG.HEADER_ROW, CONFIG.COL_SEND_STATUS).getValue();
  
  if (!vHeader) {
    sheet.getRange(CONFIG.HEADER_ROW, CONFIG.COL_SEND_TIME).setValue('메일 발송 시간');
    Logger.log('✅ V열 헤더 추가: 메일 발송 시간');
  }
  
  if (!wHeader) {
    sheet.getRange(CONFIG.HEADER_ROW, CONFIG.COL_SEND_STATUS).setValue('발송 상태');
    Logger.log('✅ W열 헤더 추가: 발송 상태');
  }
  
  Logger.log('헤더 설정 완료!');
}

/**
 * 테스트용 함수 - 메일 템플릿 미리보기
 * 실행하면 로그에 HTML 내용이 출력됩니다.
 */
function previewEmailTemplate() {
  const html = getEmailTemplate('홍길동');
  Logger.log(html);
  Logger.log('\n위 HTML을 브라우저에 붙여넣으면 메일 미리보기가 가능합니다.');
}
