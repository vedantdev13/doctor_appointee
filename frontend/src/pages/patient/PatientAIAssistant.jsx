import React, { useState, useEffect, useRef } from 'react';
import { useGetChatHistoryQuery, useChatWithAiMutation, useClearChatHistoryMutation } from '../../features/ai/aiApi';
import { toast } from 'react-hot-toast';

const PatientAIAssistant = () => {
  const { data, isLoading, refetch } = useGetChatHistoryQuery();
  const [chatWithAi, { isLoading: isSending }] = useChatWithAiMutation();
  const [clearChatHistory, { isLoading: isClearing }] = useClearChatHistoryMutation();
  
  const [input, setInput] = useState('');
  const [localMessages, setLocalMessages] = useState([]);
  
  const messagesEndRef = useRef(null);

  const handleClearChat = async () => {
    if (window.confirm('Are you sure you want to clear your entire chat history? This cannot be undone.')) {
      try {
        await clearChatHistory().unwrap();
        setLocalMessages([]);
        toast.success('Chat history cleared successfully');
        refetch();
      } catch (err) {
        toast.error('Failed to clear chat history');
      }
    }
  };

  // Sync local messages with DB history initially
  useEffect(() => {
    if (data?.data?.history) {
      setLocalMessages(data.data.history);
    }
  }, [data]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [localMessages]);

  const handleSend = async (messageText) => {
    if (!messageText.trim()) return;

    const userMessage = { _id: Date.now().toString(), role: 'user', message: messageText };
    setLocalMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const result = await chatWithAi(messageText).unwrap();
      const aiMessage = { _id: (Date.now() + 1).toString(), role: 'model', message: result.data.response };
      setLocalMessages(prev => [...prev, aiMessage]);
      refetch(); // Ensure backend history is synced
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to get response from AI. Please try again.');
      // Remove the optimistic user message if it failed completely
      setLocalMessages(prev => prev.filter(msg => msg._id !== userMessage._id));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const suggestions = [
    "I have a fever and headache. What should I do?",
    "What are the early symptoms of diabetes?",
    "Can you suggest a healthy diet plan?",
    "How much water should I drink daily?",
    "Tips for maintaining a healthy lifestyle"
  ];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100dvh-140px)] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      
      {/* Header & Disclaimer */}
      <div className="bg-blue-600 text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            AI Health Assistant
          </h1>
          <p className="text-blue-100 text-sm mt-1 opacity-90">Powered by Gemini - Your personal health guide</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button 
            onClick={handleClearChat}
            disabled={isClearing || localMessages.length === 0}
            className="text-sm bg-red-500 hover:bg-red-600 text-white py-1.5 px-3 rounded-lg shadow transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            Clear Chat
          </button>
        </div>
      </div>
      
      <div className="bg-yellow-50 border-b border-yellow-200 p-3 text-center text-yellow-800 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2">
        <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        AI responses are for informational purposes only and should not replace professional medical advice.
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50 flex flex-col gap-4">
        {isLoading ? (
          <div className="flex-1 flex justify-center items-center">
            <div className="animate-pulse text-gray-500 font-medium">Loading chat history...</div>
          </div>
        ) : localMessages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto">
            <div className="bg-blue-100 p-4 rounded-full mb-4">
              <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">How can I help you today?</h3>
            <p className="text-gray-500 mb-6">I can provide general health information, lifestyle tips, and wellness guidance.</p>
            
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(suggestion)}
                  disabled={isSending}
                  className="bg-white border border-gray-200 text-gray-700 text-sm py-2 px-4 rounded-full hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition shadow-sm"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          localMessages.map((msg) => (
            <div key={msg._id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-5 py-3 ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-sm shadow-md' 
                    : 'bg-white text-gray-800 rounded-tl-sm border border-gray-200 shadow-sm'
                }`}
              >
                {msg.role === 'model' && (
                  <div className="flex items-center gap-2 mb-1 text-xs font-bold text-blue-600 uppercase tracking-wider">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    Assistant
                  </div>
                )}
                <div className={`prose prose-sm ${msg.role === 'user' ? 'text-white' : 'text-gray-800'} max-w-none whitespace-pre-wrap`}>
                  {msg.message}
                </div>
              </div>
            </div>
          ))
        )}
        
        {isSending && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 shadow-sm rounded-2xl rounded-tl-sm px-5 py-4 max-w-[75%] flex gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your health query here..."
            className="flex-1 resize-none overflow-hidden rounded-xl border border-gray-300 bg-gray-50 py-3 pl-4 pr-12 focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 h-12 min-h-[48px] max-h-[120px] scrollbar-hide"
            rows="1"
            disabled={isSending}
          />
          <button
            onClick={() => handleSend(input)}
            disabled={!input.trim() || isSending}
            className="absolute right-2 top-1.5 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          Messages may be monitored for safety. Press Enter to send, Shift+Enter for new line.
        </p>
      </div>
    </div>
  );
};

export default PatientAIAssistant;
