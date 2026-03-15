const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const cors = require('cors')

require ('dotenv').config();

const app = express();
app.use(cors())
app.use(express.json())


//Database
const users = []
const tasks = []

//Middleware authentication
const autheticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; //Bearer token
    if(!token) {
        return res.status(401).json({error: 'Access denied. No token provided'})   
    }try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // {userid, email, role, iat, exp}
        next();
    }catch(error){
        res.status(403).json({error: 'invaild or expired token'})
    }
}

//Middleware: Authorization (Role Check)
const requireRole = (role) => {
    return (req, res, next) => {

    if (req.user.role !== role){
        return res.status(403).json({error: `Access denied. ${role} role is needed`})
    }
        next();
    };
};

//ROUTES: Authentication

// POST /api/auth/register

app.post('/api/auth/register', async (req, res) => {
    console.log('BODY:', req.body);
    try{
        const {email, password, role = 'user'} = req.body;

        //Validation
        if(!email || !password){
            return res.status(400).json({error: 'Email and Password are required'});
        }

        //Check if user exist
        if (users.find(u => u.email === email)){
            return res.status(403).json({error: "User already exists"})
        }

        //Hash Password (security)
        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = {
            id: users.length + 1,
            email,
            password: hashedPassword,
            role //user or admin
        };

        users.push(newUser);

        res.status(201).json({
            message: 'User registered successfully',
            user: {id: newUser.id, email: newUser.email, role: newUser.role}
        });
    }catch(error){
        res.status(500).json({error: error.message})
    }

})

//POST /auth/api/login
app.post('/api/auth/login', async (req, res) => {
    try{
        const {email, password} = req.body;

        //Find user
        const user = users.find(u => u.email === email);
        if(!user) {
            return res.status(400).json({error: 'Invalid credentials'})
        }

        //Verify Password
        const isValid = await bcrypt.compare(password, user.password);
        if(!isValid){
            return res.status(404).json({error: 'Invalid credentials'});
        }

        //Generate Token
        const token = jwt.sign(  //Create a token
            {userId: user.id, email: user.email, role: user.role},
            process.env.JWT_SECRET || 'secret key',
            {expiresIn: '1h'}
        );

        res.json({
            message: 'Login Successful',
            token,
            user: {id: user.id, email: user.email, role: user.role}
        });
    }catch(error){
        return res.status(500).json({error: error.message});
    }
})

//Get current user /api/auth/me
app.get('/api/auth/me', autheticateToken, (req, res) => {
    const user = users.find(u => u.id === req.user.userId);
    res.json({user: {id: user.id, email: user.email, role: user.role}})
});

//Routes protected

//Get /api/tasks - Get all tasks, (Uers sees their own, Admin sees all)
app.get('/api/tasks', autheticateToken, (req, res) =>  {
    let userTasks;

    if(req.user.role === 'admin'){
        userTasks = tasks;
    }else{
        userTasks = tasks.filter(t => t.userId === req.user.userId);
    }
    res.json({tasks: userTasks, count: userTasks.length})


})

//POST /api/tasks - Create tasks
app.post('/api/tasks', autheticateToken, (req, res) =>{
    const {title, description} = req.body;

    if(!title){
        return res.status(403).json({error: 'Title is required'});
    }

    const newTask = {
        id: tasks.length + 1,
        title,
        description: description || '',
        userId: req.user.userId,
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    res.status(201).json({message: 'Task created', task: newTask});
});

//PUT /api/tasks/:id - Update tasks (Owner or admin only)
app.put('/api/tasks/:id', autheticateToken, (req, res) => {
    const taskId = parseInt(req.params.id);
    const task = tasks.find(t => t.id === taskId);

    if(!task){
        return res.send({error: "Task not found"})
    };

    //Authorization: Only owner or admin can update
    if (task.userId !== req.user.userid && req.user.role !== 'admin'){
        return res.send(403).json({error: 'Not authorized to update this task'});
    };

    const {title, description, status} = req.body;
    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;

    res.json({message: 'Task updated', task})

})

//DELETE '/api/tasks/:id' - Delete tasks (Owner or admin)
app.delete('/api/tasks/:id', autheticateToken, (req, res) => {
    const taskId = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskId === -1){
        return res.status(400).json({error: 'task not found'})
    }

    const task = tasks[taskIndex];

    //Authorization check
    if(task.userId != req.user.userId && req.user.role !== 'admin'){
        return res.status(403).json({error: 'Not authorized to delete this task'});
    }
    // Remove the task
    tasks.splice(taskIndex, 1);
    res.json({ message: 'Task deleted' });
});

//Admin Routes

//Get /api/admin/users - List all users (Admin only)
app.get('/api/admin/users', autheticateToken, requireRole('admin'), (req, res) => {
    const safeUsers = users.map(u => ({id: u.id, email: u.email, role: u.role}));
    res.json({users: safeUsers, count: safeUsers.length});
});

//DELETE /api/admin/users/:id - Delete (Admin only)
app.delete('/api/admin/users/:id', autheticateToken, requireRole('admin'), (req, res) => {
    const userId = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === userId);

    if (index === -1){
        return res.status(404).json({error: 'User not found'});
    }

    //Preventing admin from deleting themselves
    if (userId === req.user.userId){
        return res.status(404).json({error: 'Cannot delete yourself'})
    }

    users.splice(index, 1)
    //Also delete their tasks
    for(let i = tasks.length - 1; i >= 0; i++){
        if (tasks[i].userId === userId) tasks.splice(i, 1);
    }

    res.json({message: 'User and their tasks deleted'});
})

//Start server
const PORT = process.env.PORT || 500

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("Available endpoints");
    console.log('  POST   /api/auth/register - Register new user');
    console.log('  POST   /api/auth/login - Login user');
    console.log('  GET    /api/auth/me  - Get current user (protected)');
    console.log('  GET    /api/tasks - Get tasks (protected)');
    console.log('  POST   /api/tasks - Create task (protected)');
    console.log('  PUT    /api/tasks/:id - Update task (protected)');
    console.log('  DELETE /api/tasks/:id - Delete task (protected)');
    console.log('  GET    /api/admin/users - List all users (admin only)');
    console.log('  DELETE /api/admin/users/:id - Delete user (admin only)');
})
