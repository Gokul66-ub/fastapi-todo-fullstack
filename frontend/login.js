const loginForm=document.getElementById('loginForm');
const loginBtn=document.getElementById('loginBtn');
const alertMessage=document.getElementById('alertMessage');

const API_URL = "http://127.0.0.1:8000";

async function checkExistingLogin(){

    const token=localStorage.getItem('accessToken')

    if (!token){
        return;
    }

    try{
        const response=await fetch(`${API_URL}/me`,{
            method:'GET',
            headers:{'Authorization':`Bearer ${token}`}
        });

        if (response.ok){
            window.location.replace('index.html');
        }

        else if (!response.ok){
            localStorage.removeItem('accessToken');
        }
    }

    catch (error) {

        console.error('Unable to verify login status');

    }

}

checkExistingLogin();



function showAlertMessage(message,type){

    const alert=document.createElement('div');

    alert.textContent=message;
    alert.className=`alert alert-${type}`;

    alertMessage.replaceChildren(alert);
}

loginForm.addEventListener('submit',async(event)=>{

    event.preventDefault();
    

    const email=document.getElementById('email').value.trim();
    const password=document.getElementById('password').value.trim();

    const user={
        email,
        password
    }

    try{

        loginBtn.disabled=true;
        loginBtn.textContent='Logging in..';

        const response=await fetch(`${API_URL}/login`,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify(user)
        })

        const data=await response.json();

        if (!response.ok) {

            throw new Error(typeof data.detail === 'string' ? data.detail: 'Login failed');

        }

        showAlertMessage('Login Successfully','success');

        localStorage.setItem("accessToken",data.access_token)

        console.log("Access token received:", Boolean(data.access_token));

        loginForm.reset();

        window.location.replace('index.html');

    }

    catch(error){
        showAlertMessage(error.message,'danger');
    }

    finally{
        loginBtn.disabled=false;
        loginBtn.textContent='Login';
    } 

});