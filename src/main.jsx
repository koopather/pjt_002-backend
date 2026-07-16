import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// [시각적 흔적 - React 진입점 설정 🚀]
// ReactDOM.createRoot는 우리 웹앱의 '마스터 키'와 같으며, React 가상 돔(Virtual DOM)을 브라우저 실제 HTML에 마운트(연결)해 줍니다.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
