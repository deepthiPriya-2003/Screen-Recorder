import {Routes, Route} from "react-router-dom" 
import Recorder from "./Components/Recorder"
import RecordingList from "./Components/RecordingList"
import './App.css';

function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<Recorder/>}></Route>
      <Route path="/recordings" element={<RecordingList/>}></Route>
    </Routes>
    </>
  )
}

export default App;
