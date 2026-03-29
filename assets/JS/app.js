let cl = console.log;

const todoContainer = document.getElementById('todoContainer');
const todoForm = document.getElementById('todoForm');
const todo = document.getElementById('todo');
const todoId = document.getElementById('todoId');
const addtodobtn = document.getElementById('addtodobtn');
const updatetodobtn = document.getElementById('updatetodobtn');
const spinner = document.getElementById('spinner')

let todoarr = []
function createarr(res) {
    for (const key in res) {
        todoarr.push({ ...res[key], id: key })
    }
}

let base_url = `https://todos-8712b-default-rtdb.firebaseio.com`
let todos_url = `${base_url}/todos.json`

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

async function makeapicall(api_url, method_name, msgbody) {
    msgbody = msgbody ? JSON.stringify(msgbody) : null;

    togglespinner(true)
    let resobj = await fetch(api_url, {
        method: method_name,
        body: msgbody,
        headers: {
            auth: 'token form local storage'
        }
    })
    try {
        let res = await resobj.json()
        if (!resobj.ok) {
            let err = resobj.statusText || res.error || 'something went wrong...'
            throw new Error(err)
        }
        return res
    }
    catch (err) {
        cl(err)
    }
    finally {
        togglespinner()
    }
}

//read
async function fetchdatat() {
    try {
        let res = await makeapicall(todos_url, 'GET')
        createarr(res)
        createtodo(todoarr)
    }
    catch (err) {
        cl(err)
    }
}
fetchdatat()

function createtodo(arr) {
    let result = ``
    arr.forEach((ele) => {
        result += `
                            <div class="col-md-4 mb-3" id="${ele.id}">
                                <div class="card h-100">
                                    <div class="card-body">
                                        <h5 class="card-title">${ele.todoItem}</h5>
                                        <p>UserId : ${ele.todoId}</p>
                                    </div>
                                    <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                    </div>
                                </div>
                            </div>
        `
    })
    todoContainer.innerHTML = result;
}

//create
async function onsubmittoo(eve) {
    eve.preventDefault()
    let todo_obj = {
        todoId: todoId.value,
        todoItem: todo.value
    }

    try {
        let data = await makeapicall(todos_url, 'POST', todo_obj)
        cl(data)
        todoForm.reset()
        let card = document.createElement('div')
        card.id = data.name
        card.className = `col-md-4 mb-3`
        card.innerHTML = `
                                <div class="card h-100">
                                    <div class="card-body">
                                        <h5 class="card-title">${todo_obj.todoItem}</h5>
                                        <p>UserId : ${todo_obj.todoId}</p>
                                    </div>
                                    <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                    </div>
                                </div>
        `
        todoContainer.prepend(card)
        snackbar(`The todoitem with id ${data.name} is added successfully...`, 'success')
    }
    catch (err) {
        cl(err)
        snackbar(`something went wrong...`, 'error')
    }
}

//remove
async function onRemove(eve) {
    let remove_id = eve.closest('.col-md-4').id
    try {
        let result = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        })
        if (result.isConfirmed) {
            let remove_url = `${base_url}/todos/${remove_id}.json`

            let data = await makeapicall(remove_url, 'DELETE')
            eve.closest('.col-md-4').remove()

            snackbar(`The todoitem is remove successfully...`, 'success')
        }
    }
    catch (err) {
        cl(err)
        snackbar(`something went wrong...`, 'error')
    }
}

//edit
async function onEdit(eve) {
    let edit_id = eve.closest('.col-md-4').id
    localStorage.setItem('edit_id', edit_id)

    try {
        let edit_url = `${base_url}/todos/${edit_id}.json`
        let data = await makeapicall(edit_url, 'GET')

        todo.value = data.todoItem
        todoId.value = data.todoId

        addtodobtn.classList.add('d-none')
        updatetodobtn.classList.remove('d-none')
    }
    catch (err) {
        cl(err)
    }
}

//update
async function onupatetodo(eve) {
    let upadate_id = localStorage.getItem('edit_id')
    localStorage.removeItem('edit_id')
    let updated_obj = {
        todoId: todoId.value,
        todoItem: todo.value
    }

    try {
        let update_url = `${base_url}/todos/${upadate_id}.json`
        let data = await makeapicall(update_url, 'PATCH', updated_obj)
        todoForm.reset()
        let card = document.getElementById(upadate_id)
        let h5 = card.querySelector('.card .card-body h5')
        h5.innerText = updated_obj.todoItem
        let p = card.querySelector('.card .card-body p')
        p.innerHTML = `UserId : ${updated_obj.todoId}`

        addtodobtn.classList.remove('d-none')
        updatetodobtn.classList.add('d-none')

        snackbar(`The todoitem with id ${upadate_id} is updated successfully...`, 'success')
    }
    catch (err) {
        cl(err)
        snackbar(`something went wrong...`, 'error')
    }
}


todoForm.addEventListener('submit', onsubmittoo)
updatetodobtn.addEventListener('click', onupatetodo)
