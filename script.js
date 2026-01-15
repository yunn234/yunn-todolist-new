// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { 
    getDatabase, 
    ref, 
    push, 
    onValue, 
    remove, 
    update
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAaJSD9vrMBc6setS64ZMIrGa_3t9F-cw8",
    authDomain: "yunn-todolist-new.firebaseapp.com",
    projectId: "yunn-todolist-new",
    storageBucket: "yunn-todolist-new.firebasestorage.app",
    messagingSenderId: "848385986437",
    appId: "1:848385986437:web:6c3dfdfd6ace3e8f6efeec",
    databaseURL: "https://yunn-todolist-new-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 할일 데이터 저장소
let todos = [];
let currentFilter = 'all';

// DOM 요소 가져오기
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');
const filterButtons = document.querySelectorAll('.filter-btn');

// Realtime Database에서 할일 불러오기 (실시간 업데이트)
function loadTodos() {
    const todosRef = ref(db, 'todos');
    
    onValue(todosRef, (snapshot) => {
        todos = [];
        const data = snapshot.val();
        
        if (data) {
            // Realtime Database는 객체 형태로 데이터를 저장하므로 배열로 변환
            Object.keys(data).forEach((key) => {
                todos.push({
                    id: key,
                    ...data[key]
                });
            });
            
            // 생성일 기준으로 정렬 (최신순)
            todos.sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
            });
        }
        
        renderTodos();
    }, (error) => {
        console.error('할일을 불러오는 중 오류 발생:', error);
        alert('할일을 불러오는 중 오류가 발생했습니다.');
    });
}

// 통계 업데이트
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const remaining = total - completed;

    totalCount.textContent = `전체: ${total}`;
    completedCount.textContent = `완료: ${completed}`;
    remainingCount.textContent = `남은 일: ${remaining}`;
}

// 할일 추가
async function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        alert('할일을 입력해주세요!');
        return;
    }

    try {
        const newTodo = {
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Realtime Database에 push를 사용하여 자동 생성된 키로 데이터 추가
        const todosRef = ref(db, 'todos');
        await push(todosRef, newTodo);
        
        todoInput.value = '';
        todoInput.focus();
    } catch (error) {
        console.error('할일 추가 중 오류 발생:', error);
        alert('할일을 추가하는 중 오류가 발생했습니다.');
    }
}

// 할일 삭제
async function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        try {
            const todoRef = ref(db, `todos/${id}`);
            await remove(todoRef);
        } catch (error) {
            console.error('할일 삭제 중 오류 발생:', error);
            alert('할일을 삭제하는 중 오류가 발생했습니다.');
        }
    }
}

// 할일 완료 상태 토글
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        try {
            const todoRef = ref(db, `todos/${id}`);
            await update(todoRef, {
                completed: !todo.completed
            });
        } catch (error) {
            console.error('할일 상태 변경 중 오류 발생:', error);
            alert('할일 상태를 변경하는 중 오류가 발생했습니다.');
        }
    }
}

// 할일 수정 모드 진입
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const todoItem = document.querySelector(`[data-id="${id}"]`);
    const todoText = todoItem.querySelector('.todo-text');
    const actions = todoItem.querySelector('.todo-actions');

    // 편집 모드로 전환
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-text editing';
    editInput.value = todo.text;
    
    // 저장/취소 버튼 생성
    const saveBtn = document.createElement('button');
    saveBtn.className = 'action-btn btn-save';
    saveBtn.textContent = '저장';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'action-btn btn-cancel';
    cancelBtn.textContent = '취소';

    // 기존 버튼들 제거하고 새 버튼들 추가
    actions.innerHTML = '';
    actions.appendChild(saveBtn);
    actions.appendChild(cancelBtn);

    // 텍스트를 입력 필드로 교체
    todoText.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    // 저장 버튼 클릭
    saveBtn.addEventListener('click', async () => {
        const newText = editInput.value.trim();
        if (newText === '') {
            alert('할일 내용을 입력해주세요!');
            return;
        }
        try {
            const todoRef = ref(db, `todos/${id}`);
            await update(todoRef, {
                text: newText
            });
        } catch (error) {
            console.error('할일 수정 중 오류 발생:', error);
            alert('할일을 수정하는 중 오류가 발생했습니다.');
        }
    });

    // 취소 버튼 클릭
    cancelBtn.addEventListener('click', () => {
        renderTodos();
    });

    // Enter 키로 저장
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveBtn.click();
        }
    });

    // Escape 키로 취소
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cancelBtn.click();
        }
    });
}

// 필터링된 할일 목록 가져오기
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 할일 목록 렌더링
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', todo.id);

        // 체크박스
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleTodo(todo.id));

        // 할일 텍스트
        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.text;

        // 액션 버튼들
        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'action-btn btn-edit';
        editBtn.textContent = '수정';
        editBtn.addEventListener('click', () => editTodo(todo.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn btn-delete';
        deleteBtn.textContent = '삭제';
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(text);
        li.appendChild(actions);

        todoList.appendChild(li);
    });

    updateStats();
}

// 필터 변경
function setFilter(filter) {
    currentFilter = filter;
    
    // 필터 버튼 활성화 상태 업데이트
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderTodos();
}

// 이벤트 리스너 등록
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// 필터 버튼 이벤트
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// 초기화
loadTodos();
todoInput.focus();
