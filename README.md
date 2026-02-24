# 📧 기업 교육 문의 접수 자동 답변 메일 시스템

## 개요
2026 AI지니어스 아카데미 지도교사 접수 구글폼 제출 시, 자동으로 접수 확인 메일을 발송하고 발송 이력을 기록하는 시스템입니다.

## 워크플로우
1. 교사가 구글폼 제출
2. 구글 시트에 응답 기록
3. Google Apps Script 트리거 실행
4. 교사명(I열), 이메일(K열) 추출
5. 접수 확인 메일 자동 발송
6. 구글 시트 V/W열에 발송 시간/상태 기록

## 기술 스택
- **Google Apps Script (GAS)** - 서버리스 자동화
- **Gmail API** - 메일 발송
- **Google Sheets API** - 데이터 읽기/쓰기

## 관련 링크
- [교사 접수 구글폼](https://docs.google.com/forms/d/e/1FAIpQLSdFFCaJPiVXECLVk4omYMPWMUpCtpVI0-q6WLyVpoJNukcCMw/viewform)
- [교사 접수 응답 시트](https://docs.google.com/spreadsheets/d/1edhQIbWvdWQNazL00IUriD6ZLi1jao3WpArNByoWYAc/edit?resourcekey=&gid=1742576865#gid=1742576865)

## 관리자 메일
- `aigeniusacademy2026@gmail.com`
