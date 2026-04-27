import React, { useState, useRef } from 'react';
import './style.css'; // 기존 CSS 파일 경로에 맞게 수정해주세요.

const defaultTemplates = {
  "71": "# 파이썬 코드를 작성하세요\ndef solution():\n    pass",
  "63": "// JS 코드를 작성하세요\nfunction solution() {\n}",
  "62": "import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n    }\n}"
};

export default function CodingPractice() {
  // 상태 관리 (State)
  const [toast, setToast] = useState({ show: false, msg: '', icon: '' });
  const [pdfUrl, setPdfUrl] = useState(null);
  const [language, setLanguage] = useState("71");
  const [code, setCode] = useState(defaultTemplates["71"]);
  const [output, setOutput] = useState({ type: 'info', text: '실행 결과를 대기중입니다.' });
  const [isExecuting, setIsExecuting] = useState(false);

  const toastTimer = useRef(null);

  // 1. 토스트 알림 기능
  const showToast = (msg, icon = '✅') => {
    setToast({ show: true, msg, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast({ show: false, msg: '', icon: '' });
    }, 2800);
  };

  // 2. PDF 업로드 기능
  const handlePdfUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      const fileURL = URL.createObjectURL(file);
      setPdfUrl(fileURL);
      showToast('PDF 로드 완료', '📄');
    }
  };

  // 3. 언어 변경 시 뼈대 코드 세팅
  const handleLanguageChange = (e) => {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);
    setCode(defaultTemplates[selectedLang]);
  };

  // 4. Judge0 API 실행 기능
  const runCodeWithJudge0 = async () => {
    if (!code.trim()) {
      showToast('코드를 입력하세요.', '⚠️');
      return;
    }
    
    setIsExecuting(true);
    setOutput({ type: 'info', text: '실행 중...' });

    // 주의: 환경 변수(env)에서 API 키를 불러오는 것을 권장합니다.
    // 예: process.env.REACT_APP_JUDGE0_API_KEY 또는 import.meta.env.VITE_JUDGE0_API_KEY
    const JUDGE0_API_KEY = process.env.REACT_APP_JUDGE0_API_KEY || "YOUR_API_KEY_HERE"; 

    try {
      const response = await fetch('https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=false&wait=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
          'x-rapidapi-key': JUDGE0_API_KEY
        },
        body: JSON.stringify({ language_id: parseInt(language), source_code: code })
      });
      
      const result = await response.json();
      
      if (result.compile_output) {
        setOutput({ type: 'err', text: result.compile_output });
      } else if (result.stderr) {
        setOutput({ type: 'err', text: result.stderr });
      } else {
        setOutput({ type: 'success', text: result.stdout || "출력 결과가 없습니다." });
      }
    } catch (error) {
      setOutput({ type: 'err', text: '서버 통신 오류' });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <>
      {/* 네비게이션 */}
      <nav>
        <a href="/" className="nav-logo">
          <div className="nav-logo-dot"></div> CodeMind
        </a>
        <div className="nav-links">
          <a href="/ai" className="nav-link">🤖 AI 튜터</a>
          <a href="/note" className="nav-link">📝 오답노트</a>
          <a href="/code" className="nav-link active">💻 코딩 연습</a>
          <a href="/board" className="nav-link">👥 커뮤니티</a>
        </div>
      </nav>

      {/* 메인 컨텐츠 */}
      <div style={{ padding: '30px 40px' }}>
        <h2>💻 코딩 연습</h2><br />
        <div className="code-layout">
          
          {/* 1. PDF 패널 */}
          <div className="panel-box">
            <div className="panel-header">
              📄 문제 PDF
              <label className="btn-run" style={{ marginLeft: 'auto', cursor: 'pointer' }}>
                + 업로드
                <input 
                  type="file" 
                  accept="application/pdf" 
                  style={{ display: 'none' }} 
                  onChange={handlePdfUpload} 
                />
              </label>
            </div>
            {!pdfUrl ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>PDF를 올려주세요.</div>
            ) : (
              <iframe 
                src={pdfUrl} 
                title="PDF Viewer" 
                style={{ 
                  width: '100%', 
                  height: '70vh',       /* 화면 높이의 70%만큼 차지하게 설정 */
                  minHeight: '600px',   /* 아무리 창이 작아져도 최소 600px은 유지 */
                  border: 'none',       /* 테두리 제거 (선택사항) */
                  display: 'block'

                }}
></iframe>
            )}
          </div>

          {/* 2. 에디터 패널 */}
          <div className="panel-box">
            <div className="panel-header">
              <select value={language} onChange={handleLanguageChange}>
                <option value="71">Python</option>
                <option value="63">JavaScript</option>
                <option value="62">Java</option>
              </select>
              <button 
                className="btn-run" 
                onClick={runCodeWithJudge0}
                disabled={isExecuting}
              >
                {isExecuting ? '⏳ 실행 중' : '▶ 실행'}
              </button>
            </div>
            <textarea 
              className="code-editor" 
              value={code} 
              onChange={(e) => setCode(e.target.value)}
            />
            <div className={`editor-output ${output.type === 'err' ? 'err' : ''}`}>
              {output.text}
            </div>
          </div>

          {/* 3. AI 패널 */}
          <div className="panel-box">
            <div className="panel-header">🤖 AI Copilot</div>
            <div style={{ padding: '20px' }}>AI 분석 내역이 표시됩니다.</div>
          </div>
        </div>
      </div>

      {/* 토스트 알림 */}
      <div className={`toast ${toast.show ? 'show' : ''}`}>
        <span>{toast.icon}</span>
        <span>{toast.msg}</span>
      </div>
    </>
  );
}