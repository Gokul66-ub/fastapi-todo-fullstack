const API_BASE_URL = "http://127.0.0.1:8000";



const todoTableBody = document.getElementById("todoTableBody");
const todoForm=document.getElementById('todoForm');
let editingTodoId = null;
let allTodos=[];
const searchInput=document.getElementById('searchTask');
const statusFilter = document.getElementById('statusFilter');

const loadingMessage = document.getElementById("loadingMessage");

function setLoading(isLoading) {
    loadingMessage.classList.toggle("d-none", !isLoading);
}

let isSaving=false;
const alertMessage=document.getElementById('alertMessage');
let alertTimer;
const submitBtn = document.getElementById('submitBtn');
const usernameDisplay = document.getElementById('usernameDisplay');
const logoutBtn = document.getElementById('logoutBtn');

function getAuthHeaders(){
    const token=localStorage.getItem('accessToken');
    return{
        'Authorization':`Bearer ${token}`,
        'Content-Type':'application/json'
    }
}

async function authFetch(url,options={}){

    const response=await fetch(url,{
        ...options,
        headers:{
            ...getAuthHeaders(),
            ...options.headers
        }
    });

    if (response.status===401){

        logout();
        throw new Error ('Session expired.Please Login again');
    }

    return response;
}

async function fetchCurrentUser(){

    try{
        const response=await authFetch(`${API_BASE_URL}/me`,{method:'GET'})

        if (!response.ok){
            throw new Error ("Failed to fetch User detail")
        }

        const user=await response.json();

        usernameDisplay.textContent= user.username.charAt(0).toUpperCase() + user.username.slice(1);

        console.log(user);



    }

    catch(error){
        console.log(error.message);
    }
}

// Fetch Records from the DB

async function fetchTodos(){

    setLoading(true);

    try{
        const response=await authFetch(`${API_BASE_URL}/getalltodo`,{method:'GET'});

        if (!response.ok){
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const todos=await response.json();

        allTodos=todos;

        updateDashboard(todos);
        applyFilters();

        
        
    }
    catch(error){
        
        console.error("Failed to fetch tasks:", error);
        showAlert('Failed to get Tasks','danger');
    }
    finally{
        setLoading(false);
    }
}



// Render Table

function renderTodos(todos){

    todoTableBody.innerHTML='';
    if (todos.length===0){
        todoTableBody.innerHTML=`
            <tr>
                <td colspan='5' class='text-center text-muted'>
                    No Task Available
                </td>
            </tr>
        `;
        return;
    }

    todos.forEach((todo)=>{

        const row=document.createElement('tr');

        const idCell=document.createElement('td');
        idCell.textContent=todo.id

        const titleCell = document.createElement('td');
        titleCell.textContent = todo.title;

        const descCell = document.createElement('td');
        descCell.textContent = todo.description ?? "-";

        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');

        statusBadge.textContent=todo.completed ? 'Completed':'Pending'
        statusBadge.className=todo.completed ? "badge bg-success":"badge bg-warning text-dark";

        statusCell.appendChild(statusBadge);

         // Edit and Delete buttons

        const actionCell = document.createElement('td');

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.className = 'btn btn-secondary btn-sm me-2';

        editButton.addEventListener('click', () => {
            editTodo(todo.id);
        });

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'btn btn-danger btn-sm';

        deleteButton.addEventListener('click', () => {
            deleteTodo(todo.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(idCell);
        row.appendChild(titleCell);
        row.appendChild(descCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        todoTableBody.appendChild(row);


    });

}


// ADD new record and Edit record (Post&PUT) 


todoForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    // NEW: Prevent duplicate submissions
    if (isSaving) return;

    const title = document.getElementById("title").value;

    const description =
        document.getElementById("description").value;

    const completed =
        document.getElementById("completed").checked;

    const task = {
        title,
        description,
        completed
    };

    let url;
    let method;

    if (editingTodoId === null) {

        url = `${API_BASE_URL}/createtodo`;
        method = "POST";

    } else {

        url = `${API_BASE_URL}/updatetodo/${editingTodoId}`;
        method = "PUT";
    }

    // NEW: Start saving state
    isSaving = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving...";

    try {

        const response = await authFetch(url, {
            method: method,
            body: JSON.stringify(task)
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        console.log(data);

        // Alert Notifications

        showAlert(
            method==='POST' ? "Task created successfully" : "Task updated successfully",
            'success'
        )

        // Close the Bootstrap modal
        bootstrap.Modal.getOrCreateInstance(todoModal).hide();

        // Refresh tasks, dashboard and filters
        await fetchTodos();

    } catch (error) {

        console.error("Failed to save task:", error);
        showAlert('Unable to add/update task','danger')

    } finally {

        // NEW: Restore button state
        isSaving = false;
        submitBtn.disabled = false;

        submitBtn.textContent = editingTodoId === null
            ? "Add Task"
            : "Update Task";
    }
});

// Delete Record (Delete)

async function deleteTodo(id){

    const confirmed=confirm('Are you sure you want to delete the record');

    if (!confirmed){
        return;
    }

    try{
        const response=await authFetch(`${API_BASE_URL}/deletetodo/${id}`,{method:'Delete'});

        if (!response.ok){
            throw new Error(`HTTP Error: ${response.status}`)
        }

        console.log('Deleted record Successfully');

        showAlert('Task Deleted successfully','success');

        await fetchTodos();
    }
    catch(error){
        console.error("Failed to delete record",error);
        showAlert("Failed to delete task!", "danger");
    }
}

// Edit Record (PUT)

async function editTodo(id){
    try{
        const response=await authFetch(`${API_BASE_URL}/gettodo/${id}`,{method:'GET'});

        if (!response.ok){
            throw new Error(`HTTP Error: ${response.status}`)
        }

        const todo=await response.json();
        editingTodoId=todo.id

        document.getElementById('title').value=todo.title;
        document.getElementById('description').value=todo.description ?? "-";
        document.getElementById('completed').checked=todo.completed;

        document.getElementById('submitBtn').textContent='Update Task';
        document.getElementById('addTaskModalLabel').textContent='Edit Task';

        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("addTaskModal"));
        modal.show();

    }
    catch(error){
        console.error('Failed to fetch',error);
        showAlert("Unable to retrieve task!", "danger");
    }
}

const todoModal = document.getElementById("addTaskModal");

todoModal.addEventListener("hidden.bs.modal", () => {

    editingTodoId = null;

    todoForm.reset();

    document.getElementById("submitBtn").textContent = "Add Task";
    document.getElementById('addTaskModalLabel').textContent='Add New Task';

});

// Update Dashboard

function updateDashboard(todos){
    
    const total=todos.length;
    const completed=todos.filter(todo=>todo.completed).length;
    const pending=total-completed;

    document.getElementById('totalTasks').textContent=total;
    document.getElementById('completedTasks').textContent=completed;
    document.getElementById('pendingTasks').textContent=pending;
    
}



// Filter Records to display in table


function applyFilters(){

    const searchText=searchInput.value.toLowerCase().trim();
    const selectedStatus=statusFilter.value;

    const filteredTodos=allTodos.filter(todo=>{

        const title=todo.title.toLowerCase().trim();
        const matchSearch=title.includes(searchText);

        let matchStatus=true;

        if (selectedStatus==='completed'){
            matchStatus=todo.completed===true;
        }

        else if (selectedStatus==='pending'){
            matchStatus=todo.completed===false;
        }

        return matchSearch && matchStatus;


    })

    renderTodos(filteredTodos);
}

searchInput.addEventListener('input', applyFilters);

statusFilter.addEventListener('change', applyFilters);



// Alert display

function showAlert(message,type='success'){

    clearTimeout(alertTimer);
    alertMessage.className=`alert alert-${type}`;
    alertMessage.textContent=message;
    alertMessage.classList.remove('d-none');

    alertTimer=setTimeout(()=>{
        alertMessage.classList.add('d-none')
    },4000);

}

function logout(){

    localStorage.removeItem('accessToken');
    window.location.replace('login.html');
}

logoutBtn.addEventListener('click',logout);

fetchCurrentUser();

fetchTodos();
