const alertMessage=document.getElementById('alertMessage');
const registerForm=document.getElementById('registerForm');
const registerBtn=document.getElementById('registerBtn');

const API_URL = "http://127.0.0.1:8000";


function showAlertMessage(message,type){

    const alert=document.createElement('div');

    alert.textContent=message;
    alert.className=`alert alert-${type}`

    alertMessage.replaceChildren(alert);
}

registerForm.addEventListener('submit',async(event)=>{

    event.preventDefault();
   

    const username=document.getElementById('username').value.trim();
    const email=document.getElementById('email').value.trim();
    const password=document.getElementById('password').value;
    const confirmPassword=document.getElementById('confirmPassword').value;

    if (password!==confirmPassword){

        showAlertMessage('Password not match','danger');
        return;
    }

    const user={
        username,
        email,
        password
    }

    try{

        registerBtn.disabled=true;
        registerBtn.textContent='Registering...';

        const response=await fetch(`${API_URL}/register`,{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify(user)

        })


        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof data.detail === "string"
                    ? data.detail
                    : "Registration failed. Check your inputs."
            );
        }

        showAlertMessage('Registered Successfully','success');

        registerForm.reset();

        setTimeout(()=>{
            
            window.location.href='login.html'

        },1500);



    }
    
    catch(error){
        showAlertMessage(error.message,'danger')
    }

    finally{
        registerBtn.disabled=false;
        registerBtn.textContent='Register';
    }
}
);

