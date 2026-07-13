
const spinner = document.getElementById('spinner');
const todoForm = document.getElementById('todoForm');
const todoControl = document.getElementById('todo');
const userIdControl = document.getElementById('userId');
const completedControl = document.getElementById('completed');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const todoContainer = document.getElementById('todoContainer');

function snackBar(title, icon) {
    Swal.fire({
        title: title,
        icon: icon,
        timer: 3000
    })
}

function todoStatus(status) {
    if (status) { 
        return '<span class="text-success">Completed</span>';
    } else {
        return '<span class="text-danger">Pending</span>';
    }
}

function createCards(arr) {
    let result = '';
    arr.slice().reverse().forEach(todo => {
        result += `<div class="col-md-4 mt-4" id="${todo.id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>UserId- ${todo.userId}</h3>
                    </div>
                    <div class="card-body">
                        <p>${todo.todo}</p>
                        <strong>${todoStatus(todo.completed)}</strong>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>`;
    });
    todoContainer.innerHTML = result;
}

let BASE_URL = 'https://dummyjson.com';
let TODO_URL = `${BASE_URL}/todos`;

function fetchData() {
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open("GET", TODO_URL, true);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createCards(data.todos);
            spinner.classList.add('d-none');
        } else {
            snackBar('Something went wrong!!!', 'error')
        }
    }
}
fetchData();

function onSubmitTodo(eve) {
    eve.preventDefault();
    let newObj = {
        todo: todoControl.value,
        userId: +userIdControl.value,
        completed: completedControl.value === "true"
    }
    let SUBMIT_URL = `${BASE_URL}/todos/add`;
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open("POST", SUBMIT_URL, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(JSON.stringify(newObj));
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            todoForm.reset();
            let resp = JSON.parse(xhr.response);
            let col = document.createElement('div');
            col.id = resp.id;
            col.className = 'col-md-4 mt-4';
            col.innerHTML = `<div class="card h-100">
                    <div class="card-header">
                        <h3>UserId- ${resp.userId}</h3>
                    </div>
                    <div class="card-body">
                        <p>${resp.todo}</p>
                        <strong>${todoStatus(resp.completed)}</strong>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>`
            todoContainer.prepend(col);
            spinner.classList.add('d-none');
            snackBar(`The new todo ${resp.todo} is added successfully!!!`, 'success')
        } else {
            spinner.classList.add('d-none');
            snackBar('Something went wrong!!!', 'error');
        }
    }
}

function onEdit(btn) {
    let EDIT_ID = btn.closest('.col-md-4').id;
    localStorage.setItem('EDIT_ID', EDIT_ID);
    let EDIT_URL = `${BASE_URL}/todos/${EDIT_ID}`;
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open("GET", EDIT_URL, true);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let resp = JSON.parse(xhr.response);
            todoControl.value = resp.todo;
            userIdControl.value = resp.userId;
            completedControl.value = String(resp.completed);
            addBtn.classList.add('d-none');
            updateBtn.classList.remove('d-none');
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            })
            spinner.classList.add('d-none');
        } else {
            spinner.classList.add('d-none');
        }
    }
}

function updateTodo() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    localStorage.removeItem('EDIT_ID');
    let UPDATE_URL = `${BASE_URL}/todos/${UPDATE_ID}`;
    let UPDATE_OBJ = {
        todo: todoControl.value,
        userId: +userIdControl.value,
        completed: completedControl.value === "true"
    }
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open("PATCH", UPDATE_URL, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(JSON.stringify(UPDATE_OBJ));
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            todoForm.reset();
            let col = document.getElementById(UPDATE_ID);
            col.querySelector('.card-header h3').innerText = `UserId- ${UPDATE_OBJ.userId}`;
            col.querySelector('.card-body p').innerText = UPDATE_OBJ.todo;
            col.querySelector('.card-body strong').innerHTML = todoStatus(UPDATE_OBJ.completed);
            addBtn.classList.remove('d-none');
            updateBtn.classList.add('d-none');
            spinner.classList.add('d-none');
            snackBar(`The todo ${UPDATE_OBJ.todo} is updated successfully!!!`, 'success');
        } else {
            snackBar('Something went wrong!!!', 'error');
            spinner.classList.add('d-none');
        }
    }
}

function onRemove(btn) {
    let REMOVE_ID = btn.closest('.col-md-4').id;
    let REMOVE_URL = `${BASE_URL}/todos/${REMOVE_ID}`;
    Swal.fire({
        title: `Are you sure to remove this todo with id ${REMOVE_ID}?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, remove it!"
    }).then((result) => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            let xhr = new XMLHttpRequest();
            xhr.open("DELETE", REMOVE_URL, true);
            xhr.send();
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {
                    document.getElementById(REMOVE_ID).remove();
                    spinner.classList.add('d-none');
                    snackBar(`The todo with id ${REMOVE_ID} is removed succesfully!!!`,'success');
                }else if(xhr.status === 404){
                    document.getElementById(REMOVE_ID).remove();
                    // snackBar('Something went wrong!!!', 'error');
                    spinner.classList.add('d-none');
                }
            }
        }
    });
}

todoForm.addEventListener('submit', onSubmitTodo);
updateBtn.addEventListener('click', updateTodo)