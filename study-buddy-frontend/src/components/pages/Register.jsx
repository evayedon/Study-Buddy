import { Link, useNavigate } from'react-router-dom';
import { useState } from 'react';
import axios from 'axios';


export default function Register() {
  const navigate = useNavigate()
    // handle Submit and send credential to django API
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('') 
  const [password, setPassword] = useState('')

  const handleSubmit = async() => {
    try{const response = await axios.post(('http://127.0.0.1:8000/register/'), {username: username, email: email, password: password })
  
      navigate('/dashboard')
  }
    catch(error){console.error(error)}
  }

  return (
   
    <div className='flex justify-center items-center sm:h-screen md:h-screen bg-[oklch(4.7%_0.09_281.288)]'>
      <div className='flex flex-col border-1 border-blue-500 rounded-xl justify-center items-center sm:h-[50%] md:h-[60%] w-[25%] p-10 ' >
        <p className='text-3xl font-bold mb-10 text-white'>Create Account</p>
        <div className=' w-[100%] y-5 font-bold text-white '> 
          {/* get email address */}
            <h1 className='text-white p-1'>Email</h1>
            <label ><input type='email' onChange={(e) => setEmail(e.target.value)} required className='border-1 bg-gray-500/45 focus:outline-none border-blue-500 px-2 py-1 rounded-lg w-[100%] mb-4'/></label>
            {/* get username */}
            <h1 className='text-white p-1'>Username</h1> 
            <label ><input type='text' onChange={(e)=>setUsername(e.target.value)} required className='border-1 bg-gray-500/45 border-blue-500 focus:outline-none px-2 py-1 rounded-lg w-[100%] mb-4'/></label>

            {/* get password */}
            <div className='flex justify-between text-white p-1'><h1>Password</h1>  <h1 className='text-blue-500 '>Forgot Password?</h1></div>  
            <label><input required type='password' onChange={(e)=> setPassword(e.target.value)} className=' border-1 bg-gray-500/45 rounded-lg px-2 py-1 w-[100%] focus:outline-none border-blue-500 mb-4'/></label>
            
            
        </div>
        <button onClick={handleSubmit} className='text-white bg-blue-700 p-3 font-bold rounded-xl mt-10 mb-4 hover:bg-blue-500/75 hover:cursor-pointer'>Sign Up</button>
        <div className='text-white'>Have an Account? <Link to='/login' className='text-blue-500'><u>Login</u></Link></div>
      </div>
    </div>
  )
}

