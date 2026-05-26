import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, Sparkles, CheckCircle2, Clock, ListTodo } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // 1. Added loading state
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('LOW');
  
  const [tasks] = useState([
    { id: 1, title: 'Set up Database', description: 'Install PostgreSQL and configure tables', status: 'DONE', priority: 'HIGH' },
    { id: 2, title: 'Build React UI', description: 'Create components and wire up Tailwind', status: 'IN_PROGRESS', priority: 'MEDIUM' },
    { id: 3, title: 'Integrate Spring Boot', description: 'Connect REST APIs to the frontend', status: 'TODO', priority: 'HIGH' },
  ]);

  const handleLogout = () => {
    navigate('/login');
  };

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json'
  });

  // 2. Updated AI function with loading state and rate limit handling
  const handleAiAutoFill = async () => {
    if (!title) return alert("Please type a Task Title first!");
    
    setIsLoading(true);
    setDescription("AI is thinking..."); 
    
    try {
      const response = await fetch('http://localhost:8080/api/ai/generate', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title })
      });

      // Handle Rate Limiting gracefully
      if (response.status === 429) {
        setDescription("");
        alert("The AI service is currently busy (Rate Limit). Please wait 1 minute and try again.");
        return;
      }
      
      const data = await response.json();
      
      if (data.result) {
        const cleanJson = data.result.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        setDescription(parsed.description);
        setPriority(parsed.priority);
      }
    } catch (err) {
      setDescription("");
      alert("Failed to connect to AI. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'DONE') return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    if (status === 'IN_PROGRESS') return <Clock className="h-5 w-5 text-blue-500" />;
    return <ListTodo className="h-5 w-5 text-gray-500" />;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-bold text-gray-900">TaskPortal AI</h1>
          <button onClick={handleLogout} className="flex items-center text-gray-600 hover:text-red-600 transition-colors">
            <LogOut className="mr-2 h-5 w-5" /> Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Your Tasks</h2>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
            <Plus className="mr-2 h-5 w-5" /> New Task
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <div key={task.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4 flex items-start justify-between">
                <h3 className="text-lg font-semibold text-gray-800">{task.title}</h3>
                {getStatusIcon(task.status)}
              </div>
              <p className="mb-4 text-sm text-gray-600">{task.description}</p>
              <div className="flex items-center justify-between text-xs font-medium">
                <span className={`rounded-full px-2.5 py-0.5 ${
                  task.priority === 'HIGH' ? 'bg-red-100 text-red-700' :
                  task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {task.priority}
                </span>
                <span className="text-gray-500">{task.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Create Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Create New Task</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsModalOpen(false); }}>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Task Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" 
                  placeholder="e.g., Set up AWS Deployment" 
                />
              </div>
              
              {/* 3. Updated Button with Loading State */}
              <button 
                type="button" 
                onClick={handleAiAutoFill}
                disabled={isLoading}
                className={`flex w-full items-center justify-center rounded-lg border border-purple-200 py-2 text-sm font-semibold transition-colors ${
                  isLoading 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}
              >
                <Sparkles className="mr-2 h-4 w-4" /> 
                {isLoading ? "Generating..." : "AI Auto-Fill Description & Priority"}
              </button>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" 
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Priority</label>
                  <select 
                    value={priority} 
                    onChange={(e) => setPriority(e.target.value)} 
                    className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none"
                  >
                    <option>LOW</option>
                    <option>MEDIUM</option>
                    <option>HIGH</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Due Date</label>
                  <input type="date" className="w-full rounded-lg border border-gray-300 p-2 focus:border-blue-500 focus:outline-none" />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg px-4 py-2 font-medium text-gray-600 hover:bg-gray-100">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Save Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}