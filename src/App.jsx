import React, { useEffect, useState, useRef } from 'react'
import { ZIM } from 'zego-zim-web';
import bg from "./assets/bg.jpg"


const appID = Number(import.meta.env.VITE_ZIM_APP_ID);
const tokenA = import.meta.env.VITE_ZIM_TOKEN_A;
const tokenB = import.meta.env.VITE_ZIM_TOKEN_B;

console.log("App ID:", import.meta.env.VITE_ZIM_APP_ID);


function App() {
  const [ZimInstance, setZimInstance] = useState(null);
  const [userInfo, setUserInfo] = useState(null)
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState("Adarsh")
  const [isLoggedIn, setIsLoggedIn] = useState(false)


  const messageEndRef = useRef(null)


  useEffect(() => {
    const instance = ZIM.create(appID)
    setZimInstance(instance)
    instance.on('error', function (zim, errorInfo) {
      console.log('error', errorInfo.code, errorInfo.message);
    });

    instance.on('connectionStateChanged', function (zim, { state, event }) {
      console.log('connectionStateChanged', state, event);

    });

    instance.on('peerMessageReceived', function (zim, { messageList }) {
      setMessages(prev => [...prev, ...messageList])
    });

    instance.on('tokenWillExpire', function (zim, { second }) {
      console.log('tokenWillExpire', second);
      zim.renewToken(selectedUser === "Adarsh" ? tokenA : tokenB)
        .then(function () {
          console.log("token-renewed")
        })
        .catch(function (err) {
          console.log(err.message)
        })
    });
    return () => {
      instance.destroy()
    }
  }, [])

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }

  }, [messages])

  const handleLogin = () => {
    const info = { userID: selectedUser, userName: selectedUser === "Adarsh" ? "Adarsh" : "Kanku" };
    setUserInfo(info)

    const loginToken = selectedUser === "Adarsh" ? tokenA : tokenB;

    if (ZimInstance) {
      ZimInstance.login(info, loginToken)
        .then(function () {
          setIsLoggedIn(true);
          console.log("logged in successfully!")
        })
        .catch(function (err) {
          console.log(err.message)
        });
    } else {
      console.log("intance error")
    }
  }

  const handleSendMessage = () => {
    if (!isLoggedIn) return

    const toConversationID = selectedUser === "Adarsh" ? "Kanku" : "Adarsh";
    const conversationType = 0; // Message type; One-to-one chat: 0, in-room chat: 1, group chat:2 
    const config = {
      priority: 1,
    };

    const messageTextObj = {
      type: 1,
      message: messageText,
      extendedData: ''
    };


    ZimInstance.sendMessage(messageTextObj, toConversationID, conversationType, config)
      .then(function ({ message }) {
        setMessages(prev => [...prev,{ ...message, senderUserID: userInfo.userID }])
      })
      .catch(function (err) {
        console.log(err.message)
      });
    setMessageText("")
  }

  const formatTime = (timeStamp) => {
    const date = new Date(timeStamp)
    return date.toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit'
    })
  }



  return (
    <div className='w-full h-screen p-[20px] flex flex-col items-center bg-cover bg-center' style={{ backgroundImage: `url(${bg})` }}>
      <h1 className='text-white font-bold text-[30px]'>Adarsh Chat App</h1>

      {!isLoggedIn ?
        (<div id="scrl" className='w-[90%] max-w-[600px] h-[400px] overflow-auto p-[20px] backdrop-blur shadow-2xl
        mt-[30px] rounded-xl flex flex-col items-center justify-center gap-[30px] border-2
        border-gray-700'>

          <h1 className='text-[30px] font-semibold text-white'>Select User</h1>
          <select className='px-[20px] rounded-xl py-[5px] bg-[#1f2525] text-white flex justify-start' onChange={(e) => { setSelectedUser(e.target.value) }} value={selectedUser}>
            <option value="Adarsh">Adarsh Mishra</option>
            <option value="Kanku">Kanku</option>
          </select>
          <button className='p-[10px] bg-white font-semibold cursor-pointer
          text-black rounded-lg w-[100px]' onClick={handleLogin}>Login</button>
        </div>)
        : (<div id="scrl" className='w-[90%] max-w-[800px] h-[600px] overflow-auto p-[20px] backdrop-blur shadow-2xl
        mt-[30px] bg-[#00000020] mt-[30px] rounded-xl flex flex-col items-center  gap-[30px] border-2
        border-gray-700'>

        <h2 className='text-white text-[20px]'>{userInfo.userName} <span className='text-gray-400'>chatting with</span> {selectedUser==="Adarsh"?"Kanku":"Adarsh"} </h2>
        <div className='w-full h-[1px] bg-gray-800'></div>
        <div id="scrl" className='rounded-2xl w-full p-[20px] flex flex-col gap-[10px] items-center h-[300px] overflow-auto'>

        {messages.map((msg,i)=>{
          const isOwnMessage = msg.senderUserID===userInfo.userID
          return(
          <div key={i} className={`flex w-full mb-2 ${isOwnMessage?"justify-end":"justify-start"}`}>

          <div className={`px-[20px] py-[10px] shadow-lg ${isOwnMessage?"bg-[#0f1010] rounded-br-0 rounded-t-2xl rounded-bl-2xl":"bg-[#1c2124] rounded-bl-0 rounded-t-2xl rounded-br-2xl"} text-white`}>
            <div>
              {msg.message}
            </div>
            <div className='text-[13px] text-gray-400'>
              {formatTime(msg.timestamp)}
            </div>
          </div>
          </div>)
        })}
        <div ref={messageEndRef}/>

        <div className='flex items-center justify-center gap-[20px] w-full h-[100px] fixed bottom-0 px-[20px]'>
          <input type="text" placeholder='message' className='rounded-2xl bg-gray-700 outline-none text-white px-[20px] py-[10px] placeholder-white w-full'
          onChange={(e)=>{setMessageText(e.target.value)}}value={messageText}/>
          <button className='p-[10px] bg-white text-black rounded-2xl w-[100px] font-semibold'
           onClick={handleSendMessage}>Send</button>
        </div>
        </div>
        </div>)}
    </div>
  )
}

export default App
