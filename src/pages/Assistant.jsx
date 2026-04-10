import { useState, useRef, useEffect } from 'react'
import { Send, Bot } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function Assistant() {
  const { theme } = useTheme()
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: `Hello! I'm Karevo's AI Health Assistant. How can I help you today?

You can ask me about:
- General health questions
- Medication information
- Symptom assessment
- Health tips and reminders`
    }
  ])
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  const isDark = theme === 'dark'
  
  // Theme colors
  const bgMain = isDark ? 'bg-slate-900' : 'bg-gray-50'
  const bgCard = isDark ? 'bg-slate-800' : 'bg-white'
  const textMain = isDark ? 'text-white' : 'text-gray-900'
  const textSub = isDark ? 'text-slate-400' : 'text-gray-600'
  const borderColor = isDark ? 'border-slate-700' : 'border-gray-200'
  const bgInput = isDark ? 'bg-slate-700' : 'bg-white'
  const bgBotMessage = isDark ? 'bg-slate-700' : 'bg-gray-100'

  const quickQuestions = [
    'What are the symptoms of malaria?',
    'How do I manage my diabetes?',
    'What foods should I avoid with high blood pressure?',
    'How much water should I drink daily?'
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')

    // Simulate bot response
    setTimeout(() => {
      const botResponse = getBotResponse(input)
      setMessages(prev => [...prev, { role: 'bot', content: botResponse }])
    }, 1000)
  }

  const getBotResponse = (question) => {
    const q = question.toLowerCase()
    if (q.includes('malaria')) {
      return `Common symptoms of malaria include:

• Fever and chills
• Headache
• Sweating and shivering
• Muscle pains
• Nausea and vomiting

If you experience these symptoms, especially after traveling to a malaria-endemic area, please see a healthcare provider immediately for testing. Early treatment is crucial.`
    }
    if (q.includes('diabetes')) {
      return `Managing Type 2 Diabetes involves:

1. **Medication**: Take Metformin as prescribed
2. **Diet**: Focus on whole grains, vegetables, lean proteins
3. **Exercise**: Aim for 30 minutes daily
4. **Monitoring**: Check blood sugar regularly
5. **Follow-up**: Regular checkups with your doctor

Always consult your healthcare provider for personalized advice.`
    }
    if (q.includes('blood pressure') || q.includes('hypertension')) {
      return `Foods to limit with high blood pressure:

• Salt (reduce sodium intake)
• Processed foods
• Fried foods
• Alcohol
• Caffeine

Foods that help:
• Fruits and vegetables
• Whole grains
• Lean proteins
• Low-fat dairy

The DASH diet is specifically designed for blood pressure management.`
    }
    if (q.includes('water') || q.includes('drink')) {
      return `Daily water intake recommendations:

• Men: About 3.7 liters (15 cups)
• Women: About 2.7 liters (11 cups)

This includes water from food and other beverages. Factors like exercise, weather, and health conditions can affect your needs.

A simple tip: Drink water when you're thirsty, and increase intake during hot weather or exercise.`
    }
    return `Thank you for your question! I'm here to help with general health information. 

For specific medical advice, please consult a healthcare provider. If you're experiencing symptoms, don't delay seeking medical attention.

Is there anything else you'd like to know?`
  }

  const handleQuickQuestion = (question) => {
    setInput(question)
  }

  return (
    <div className={`min-h-screen ${bgMain}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-2xl lg:text-3xl font-bold ${textMain}`}>AI Health Assistant</h1>
          <p className={`${textSub} mt-1`}>Get instant health guidance and support</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Area */}
          <div className={`${bgCard} rounded-2xl shadow-card overflow-hidden border ${borderColor}`}>
            {/* Messages */}
            <div className="h-[500px] overflow-y-auto p-6 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'bot' ? 'bg-primary text-white' : 'bg-accent text-white'
                  }`}>
                    {message.role === 'bot' ? <Bot size={18} /> : <span className="text-sm font-bold">U</span>}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    message.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-sm' 
                      : `${bgBotMessage} ${textMain} rounded-tl-sm`
                  }`}>
                    <p className="whitespace-pre-line text-sm leading-relaxed">{message.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className={`border-t ${borderColor} p-4`}>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your question..."
                  className={`flex-1 px-4 py-3 border-2 ${borderColor} rounded-lg focus:border-primary focus:outline-none ${bgInput} ${textMain}`}
                />
                <button
                  onClick={handleSend}
                  className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Questions */}
          <div className={`${bgCard} rounded-2xl p-6 shadow-card h-fit border ${borderColor}`}>
            <h3 className={`text-lg font-bold ${textMain} mb-4`}>Quick Questions</h3>
            <div className="space-y-2">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickQuestion(question)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${
                    isDark 
                      ? 'bg-slate-700 text-slate-300 hover:bg-primary hover:text-white' 
                      : 'bg-gray-50 text-gray-600 hover:bg-primary hover:text-white'
                  }`}
                >
                  {question}
                </button>
              ))}
            </div>

            <div className={`mt-6 p-4 rounded-lg ${isDark ? 'bg-yellow-900/30' : 'bg-yellow-50'}`}>
              <p className={`text-sm ${isDark ? 'text-yellow-300' : 'text-yellow-800'}`}>
                <strong>Note:</strong> This is an AI assistant for general health information only. 
                For emergencies, please call your local emergency services.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

