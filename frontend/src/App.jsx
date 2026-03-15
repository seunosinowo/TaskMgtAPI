const API_URL = 'http://localhost:5000'; //Backend address

import { use } from "react";
import { useState, useEffect } from "react";

export default function Home() {

  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
      fetchUser(savedToken);
    }
  }, []);

  //Authentication with API
  const register = async (role = 'user') => {
    try{
      const response = await fetch (`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email, password, role}),
      });

      const data = await response.json();

      if(!response.ok) throw new Error(data.error);
      setMessage(`Real registration ${data.message}`);
    }catch(error){
      setMessage(`${error.message}`)
    }
  };

  const login = async () => {
    try{
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password})
      });

      const data = await response.json();

      if(!response.ok) throw new Error(data.error);

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token) //persists across refreshes

      setMessage(`Welcome ${data.user.email}`)
      fetchTasks(data.token);
    }catch(error){
      setMessage(`${error.message}`)
    }
  }

  const logout = () => {
    setToken('');
    setUser(null);
    setTasks([]);
    localStorage.removeItem('token'); //clear persisted token
    setMessage('Logged out (token cleared)')
  }

  //fetch current user
  const fetchUser = async(authToken) => {
      try{
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            "Authorization": `Bearer ${authToken}` //Send token in header
          },
        });

        const data = await response.json();
        if(response.ok){
          setUser(data.user);
          fetchTasks(authToken);
        }
      }catch(error){
        console.error('Token invalid')
        localStorage.removeItem('token')
      };
  };

  //Task operations
  const fetchTasks = async (authToken = token) => {
    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTasks(data.tasks);
      console.log('Fetched from API: ', data.tasks);
    } catch (error) {
      setMessage(`${error.message}`);
    }
  };

  const createTask = async () => {
  try {
    const res = await fetch(`${API_URL}/api/tasks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: newTaskTitle,
        description: newTaskDesc
      })
    });

    const data = await res.json();
    setMessage(data.message || data.error);
    setNewTaskTitle('');                
    setNewTaskDesc('');
    fetchTasks();

  } catch (error) {
    setMessage('Failed to create task');
  }
};

const updateTask = async() => {
  try {
    const res = await fetch(`${API_URL}/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,  //JWT authentication
        'Content-Type': 'application/json',  //Sending JSON data
      },
      body: JSON.stringify(updates), //Convert object to json string
    });

    //Response Handling
    const data = await res.json();
    setMessage(data.message || data.error);
    fetchTasks();
  }catch(error){
    setMessage('Failed to update task');
  } 
};

const deleteTask = async (taskId) => {
  try {
    const response = await fetch(`${API_URL}/api/tasks/${taskId}`, {
      method: 'DELETE',
      headers: {'Authorization': `Bearer: ${token}`},
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    setMessage(`${data.message}`)
    fetchTasks();
  }catch (error){
    setMessage(`${error.message}`);
  }
};

//Admin with API
const fetchAllUsers = async () => {
  try{
    const response = await fetch(`${API_URL}/api/admin/users`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await response.json();

    if(!response.ok) throw new Error(data.error);
    console.log('📡 Real admin data:', data.users);
    setMessage(`✅ Admin: Found ${data.count} real users (check console)`);
  }catch(error){
    setMessage(`❌ ${error.message}`);
  }
}


  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h1>Task Management App (API Connected)</h1>
      {message && (
        <div style={{ padding: '10px', background: '#fff3cd', borderRadius: '5px', marginBottom: '20px', border: '1px solid #ffc107' }}>{message}</div>
      )}
      {!token ? (
        <div style={{ border: '1px solid #ddd', padding: '20px', borderRadius: '8px' }}>
          <h2>Login / Register</h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => register('user')} style={{ padding: '10px 20px' }}>Register</button>
            <button onClick={login} style={{ padding: '10px 20px', background: '#6c757d', color: 'white' }}>Login</button>
          </div>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2>Welcome, {user?.email}</h2>
              <p>Role: <strong>{user?.role}</strong></p>
            </div>
            <button onClick={logout} style={{ padding: '10px 20px', background: '#dc3545', color: 'white' }}>Logout</button>
          </div>
          <div style={{ border: '1px dashed #dc3545', padding: '20px', margin: '20px 0', borderRadius: '8px' }}>
            <h3>Create Task</h3>
            <input
              placeholder="Task Title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
            />
            <input
              placeholder="Description"
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              style={{ display: 'block', margin: '10px 0', padding: '8px', width: '100%' }}
            />
            <button onClick={createTask} style={{ padding: '10px 20px', background: '#6c757d', color: 'white' }}>Create Task</button>
          </div>
          <div>
            <h3>Tasks ({tasks.length})</h3>
            {tasks.length === 0 ? (
              <p>No tasks found.</p>
            ) : (
              tasks.map(task => (
                <div key={task.id} style={{ border: '1px dashed #999', padding: '15px', margin: '10px 0', borderRadius: '8px', background: '#f8f9fa' }}>
                  <h4>{task.title}</h4>
                  <p>{task.description}</p>
                  <p>Status: <strong>{task.status}</strong></p>
                  <p style={{ fontSize: '12px', color: '#666' }}>ID: {task.id}</p>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button onClick={() => updateTask(task.id, { status: 'completed' })}>Mark Complete</button>
                    <button onClick={() => deleteTask(task.id)} style={{ background: '#dc3545', color: 'white' }}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
          {user?.role === 'admin' && (
            <div style={{ border: '2px dashed #ff9800', padding: '20px', margin: '20px 0', borderRadius: '8px' }}>
              <h3>Admin Panel</h3>
              <button onClick={fetchAllUsers} style={{ padding: '10px 20px', background: '#6c757d', color: 'white' }}>Fetch All Users</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}