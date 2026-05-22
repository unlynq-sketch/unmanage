import React, { useState } from 'react';
import { Task, Client, TeamMember } from '../../types';
import { Plus, Trash2, Calendar, User, CheckCircle2, AlertCircle, X, Archive, RotateCcw, Search } from 'lucide-react';
import { createPortal } from 'react-dom';

interface TasksListProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  clients: Client[];
  team: TeamMember[];
}

export function TasksList({ tasks, setTasks, clients, team }: TasksListProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [taskToArchive, setTaskToArchive] = useState<Task | null>(null);
  const [taskToUnarchive, setTaskToUnarchive] = useState<Task | null>(null);
  
  const [showArchive, setShowArchive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const statuses: { id: Task['status'], label: string }[] = [
    { id: 'todo', label: 'To Do' },
    { id: 'in-progress', label: 'In Progress' },
    { id: 'review', label: 'Review' },
    { id: 'done', label: 'Done' }
  ];

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleDeleteConfirm = () => {
    if (taskToDelete) {
      setTasks(tasks.filter(t => t.id !== taskToDelete.id));
      setTaskToDelete(null);
    }
  };

  const handleArchiveConfirm = () => {
    if (taskToArchive) {
      setTasks(tasks.map(t => t.id === taskToArchive.id ? { ...t, archived: true } : t));
      setTaskToArchive(null);
    }
  };

  const handleUnarchiveConfirm = () => {
    if (taskToUnarchive) {
      setTasks(tasks.map(t => t.id === taskToUnarchive.id ? { ...t, archived: false } : t));
      setTaskToUnarchive(null);
    }
  };

  const handleSaveTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const status = formData.get('status') as Task['status'];
    const priority = formData.get('priority') as Task['priority'];
    const assigneeId = formData.get('assigneeId') as string;
    const clientId = formData.get('clientId') as string;
    const dueDate = formData.get('dueDate') as string;

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, title, description, status, priority, assigneeId, clientId, dueDate } : t));
    } else {
      const newTask: Task = {
        id: `TSK-${Date.now()}`,
        title, description, status, priority, assigneeId, clientId, dueDate, archived: false
      };
      setTasks([newTask, ...tasks]);
    }
    setIsAddModalOpen(false);
    setEditingTask(null);
  };

  const getAssignee = (id?: string) => team.find(tm => tm.id === id);
  const getClient = (id?: string) => clients.find(c => c.id === id);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'low': return 'text-[#0ca3e5] bg-[#0ca3e5]/10 border-[#0ca3e5]/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const activeTasks = tasks.filter(t => !t.archived);
  const archivedTasks = tasks.filter(t => t.archived);
  
  const filteredArchivedTasks = archivedTasks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 border border-white/10 p-4 sm:p-6 rounded-xl gap-4">
        <div>
          <h3 className="font-semibold text-lg text-white">
            {showArchive ? 'Archived Tasks' : 'Tasks Board'}
          </h3>
          <p className="text-sm text-muted">
            {showArchive ? 'View and manage archived tasks' : 'Manage agency tasks and projects'}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {showArchive && (
            <div className="relative w-full sm:w-auto mb-2 sm:mb-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} />
              <input
                type="text"
                placeholder="Search archives..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
              />
            </div>
          )}
          
          <button 
            onClick={() => setShowArchive(!showArchive)}
            className="flex-1 sm:flex-none border border-white/10 bg-white/5 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            {showArchive ? (
              <>Board View</>
            ) : (
              <><Archive size={16} /> Archive View</>
            )}
          </button>
          
          {!showArchive && (
            <button 
              onClick={() => { setEditingTask(null); setIsAddModalOpen(true); }}
              className="flex-1 sm:flex-none bg-[#0ca3e5] text-[#011017] px-4 py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={16} /> Add Task
            </button>
          )}
        </div>
      </div>

      {showArchive ? (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden h-full">
          {filteredArchivedTasks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#011017]/50">
                    <th className="py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Task</th>
                    <th className="py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Status</th>
                    <th className="py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Priority</th>
                    <th className="py-4 px-6 text-xs font-semibold text-muted uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredArchivedTasks.map(task => (
                    <tr key={task.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white text-sm">{task.title}</div>
                        <div className="text-xs text-muted truncate max-w-xs">{task.description}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs uppercase font-bold text-muted bg-white/10 px-2 py-1 rounded">
                          {statuses.find(s => s.id === task.status)?.label || task.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2 opacity-100">
                          <button 
                            onClick={() => setTaskToUnarchive(task)}
                            className="bg-white/10 hover:bg-white/20 p-2 text-white rounded-md transition-colors"
                            title="Unarchive"
                          >
                            <RotateCcw size={16} />
                          </button>
                          <button 
                            onClick={() => setTaskToDelete(task)}
                            className="bg-red-500/10 hover:bg-red-500/20 p-2 text-red-400 rounded-md transition-colors"
                            title="Delete Permanently"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-muted">
              <Archive size={48} className="mb-4 opacity-20" />
              <p>No archived tasks found.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
          {statuses.map(statusCol => {
            const colTasks = activeTasks.filter(t => t.status === statusCol.id);
            
            return (
              <div 
                key={statusCol.id} 
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col h-full min-h-[500px]"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const taskId = e.dataTransfer.getData('taskId');
                  if (taskId) {
                    handleStatusChange(taskId, statusCol.id as Task['status']);
                  }
                }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-white uppercase tracking-wider text-xs">{statusCol.label}</h4>
                  <span className="bg-white/10 text-muted px-2 py-0.5 rounded text-xs font-bold">{colTasks.length}</span>
                </div>
                
                <div className="flex-1 space-y-3">
                  {colTasks.map(task => {
                    const assignee = getAssignee(task.assigneeId);
                    const client = getClient(task.clientId);
                    
                    return (
                      <div 
                        key={task.id} 
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('taskId', task.id);
                          e.currentTarget.style.opacity = '0.5';
                        }}
                        onDragEnd={(e) => {
                          e.currentTarget.style.opacity = '1';
                        }}
                        className="bg-[#011017] border border-white/5 rounded-lg p-4 group hover:border-white/20 transition-all cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => { setEditingTask(task); setIsAddModalOpen(true); }}
                              className="p-1 text-muted hover:text-[#0ca3e5] rounded"
                              title="Edit Task"
                            >
                              <User size={14} />
                            </button>
                            <button 
                              onClick={() => setTaskToArchive(task)}
                              className="p-1 text-muted hover:text-amber-400 rounded"
                              title="Archive Task"
                            >
                              <Archive size={14} />
                            </button>
                            <button 
                              onClick={() => setTaskToDelete(task)}
                              className="p-1 text-muted hover:text-red-400 rounded"
                              title="Delete Task"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        
                        <h5 className="font-semibold text-white text-sm mb-1 cursor-pointer" onClick={() => { setEditingTask(task); setIsAddModalOpen(true); }}>
                          {task.title}
                        </h5>
                        <p className="text-xs text-muted line-clamp-2 mb-3">{task.description}</p>
                        
                        {client && (
                          <div className="text-[10px] text-muted mb-3 flex items-center gap-1 border border-white/5 rounded bg-white/5 px-2 py-1 inline-flex">
                            <User size={10} /> {client.company || client.name}
                          </div>
                        )}
                        
                        <div className="flex justify-between items-center mt-auto pt-3 border-t border-white/5">
                          <div className="flex items-center gap-2 text-xs text-muted">
                            <Calendar size={12} />
                            <span className={task.dueDate < new Date().toISOString().split('T')[0] && task.status !== 'done' ? 'text-red-400' : ''}>
                              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {/* Quick status change */}
                            <select 
                              value={task.status}
                              onChange={(e) => handleStatusChange(task.id, e.target.value as Task['status'])}
                              className="text-[10px] bg-transparent text-muted outline-none cursor-pointer hover:text-white"
                            >
                              {statuses.map(s => (
                                <option key={s.id} value={s.id} className="bg-[#011017]">{s.label}</option>
                              ))}
                            </select>
                            
                            {assignee ? (
                              <img src={assignee.avatar} alt={assignee.name} className="w-6 h-6 rounded-full ring-2 ring-[#011017]" title={assignee.name} />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px]"><User size={10} /></div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div className="h-full flex items-center justify-center border-2 border-dashed border-white/5 rounded-lg text-muted text-xs p-4 text-center">
                      No tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2">Delete Task</h3>
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to {taskToDelete.archived ? 'permanently delete' : 'delete'} this task? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setTaskToDelete(null)}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Archive Confirmation Modal */}
      {taskToArchive && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2">Archive Task</h3>
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to archive this task? You can view and restore it later from the Archive View.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setTaskToArchive(null)}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleArchiveConfirm}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/20 transition-colors"
              >
                Archive
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Unarchive Confirmation Modal */}
      {taskToUnarchive && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-2">Unarchive Task</h3>
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to unarchive this task? It will be moved back to the Tasks Board.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setTaskToUnarchive(null)}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleUnarchiveConfirm}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-[#0ca3e5]/10 text-[#0ca3e5] hover:bg-[#0ca3e5]/20 border border-[#0ca3e5]/20 transition-colors"
              >
                Unarchive
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Add / Edit Task Modal */}
      {isAddModalOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#011017] border border-white/10 rounded-xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h3 className="font-bold text-white">{editingTask ? 'Edit Task' : 'Add New Task'}</h3>
              <button onClick={() => { setIsAddModalOpen(false); setEditingTask(null); }} className="text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSaveTask} className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Task Title</label>
                <input type="text" required name="title" defaultValue={editingTask?.title || ''}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Description</label>
                <textarea required name="description" defaultValue={editingTask?.description || ''} rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Status</label>
                  <select name="status" defaultValue={editingTask?.status || 'todo'} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                    {statuses.map(s => (
                      <option key={s.id} value={s.id} className="bg-[#011017]">{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Priority</label>
                  <select name="priority" defaultValue={editingTask?.priority || 'medium'} required className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                    <option value="low" className="bg-[#011017]">Low</option>
                    <option value="medium" className="bg-[#011017]">Medium</option>
                    <option value="high" className="bg-[#011017]">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Assignee</label>
                  <select name="assigneeId" defaultValue={editingTask?.assigneeId || ''} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                    <option value="" className="bg-[#011017]">Unassigned</option>
                    {team.map(tm => (
                      <option key={tm.id} value={tm.id} className="bg-[#011017]">{tm.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Due Date</label>
                  <input type="date" required name="dueDate" defaultValue={editingTask?.dueDate || new Date().toISOString().split('T')[0]}
                    style={{ colorScheme: 'dark' }}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted uppercase tracking-wider mb-1.5">Related Client (Optional)</label>
                <select name="clientId" defaultValue={editingTask?.clientId || ''} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#0ca3e5]/50 transition-colors">
                  <option value="" className="bg-[#011017]">None</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id} className="bg-[#011017]">{c.company || c.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => { setIsAddModalOpen(false); setEditingTask(null); }} className="flex-1 py-2 rounded-lg text-sm font-bold border border-white/10 hover:bg-white/5 transition-colors text-white">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-[#0ca3e5] text-[#011017] py-2 rounded-lg text-sm font-bold hover:brightness-110 transition-colors">
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
