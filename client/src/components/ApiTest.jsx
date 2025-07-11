import React, { useState } from 'react';
import { API } from '../api';

/**
 * Simple API test component for mobile debugging
 */
export default function ApiTest() {
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testApiConnection = async () => {
    setLoading(true);
    try {
      console.log('Testing API connection to:', API);
      
      const response = await fetch(`${API}/`);
      const data = await response.json();
      
      console.log('API test response:', data);
      setTestResult({
        success: true,
        status: response.status,
        data: data
      });
    } catch (error) {
      console.error('API test failed:', error);
      setTestResult({
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const testFileUpload = async () => {
    setLoading(true);
    try {
      console.log('Testing file upload to:', API);
      
      // Create a simple test file
      const testBlob = new Blob(['test'], { type: 'text/plain' });
      const testFile = new File([testBlob], 'test.txt', { type: 'text/plain' });
      
      const formData = new FormData();
      formData.append('file', testFile);
      
      const response = await fetch(`${API}/api/upload`, {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      console.log('File upload test response:', data);
      setTestResult({
        success: response.ok,
        status: response.status,
        data: data
      });
    } catch (error) {
      console.error('File upload test failed:', error);
      setTestResult({
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>API Тест для мобильных устройств</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <p><strong>API URL:</strong> {API}</p>
        <p><strong>User Agent:</strong> {navigator.userAgent}</p>
        <p><strong>Platform:</strong> {navigator.platform}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={testApiConnection}
          disabled={loading}
          style={{ marginRight: '10px', padding: '10px 20px' }}
        >
          {loading ? 'Тестирование...' : 'Тест подключения к API'}
        </button>
        
        <button 
          onClick={testFileUpload}
          disabled={loading}
          style={{ padding: '10px 20px' }}
        >
          {loading ? 'Тестирование...' : 'Тест загрузки файла'}
        </button>
      </div>

      {testResult && (
        <div style={{ 
          padding: '15px', 
          backgroundColor: testResult.success ? '#d4edda' : '#f8d7da',
          borderRadius: '8px',
          border: `1px solid ${testResult.success ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          <h3>Результат теста:</h3>
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(testResult, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h3>Инструкции:</h3>
        <ol>
          <li>Нажмите "Тест подключения к API" для проверки связи с сервером</li>
          <li>Нажмите "Тест загрузки файла" для проверки загрузки</li>
          <li>Откройте консоль разработчика для просмотра логов</li>
          <li>Проверьте результаты тестов</li>
        </ol>
      </div>
    </div>
  );
} 