import React from 'react'
import SignIn from "./pages/signIn.jsx"
import SignUp from './pages/signUp.jsx'
import {Routes,Route} from "react-router-dom"
import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { userDataContext } from './context/UserContext.jsx'
import ResumeOptimization from './pages/ResumeOptimization.jsx'
function App() {
  const {userData,setUserData}=useContext(userDataContext)
  return (
    <div>
      <Routes>
         <Route path="/" element={userData?<ResumeOptimization/>:<Navigate to="/signin"/>}/>
        <Route path="/signup" element={!userData?<SignUp/>:<Navigate to={"/"}/>}></Route>
        <Route path="/signin" element={!userData?<SignIn/>:<Navigate to={"/"}/>}></Route>
        <Route path="/resume-optimization" element={userData?<ResumeOptimization/>:<Navigate to={"/signin"}/>}></Route>
      </Routes>
    </div>
  )
}

export default App
