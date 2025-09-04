import {Component} from "react" 
import {Link} from "react-router-dom"


class Recorder extends Component {
     state = {
      recording: false,
      videoURL: null,
      timer: 0
      
    };

    
    mediaRecorder = null;
    chunks = [];
    timerInterval = null;

  
  startRecording = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    });

    this.mediaRecorder = new MediaRecorder(stream);
    this.chunks = [];

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      this.setState({ videoURL: url });
    };

    this.mediaRecorder.start();
    this.setState({ recording: true });

    
    let seconds = 0;
    this.timerInterval = setInterval(() => {
      seconds++;
      this.setState({ timer: seconds });
      if (seconds >= 180) {
        this.stopRecording();
      }
    }, 1000);
  };

  
  stopRecording = () => {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.mediaRecorder.stop();
    }
    this.setState({ recording: false, timer: 0 });
    clearInterval(this.timerInterval);
  };

  
  downloadVideo = () => {
    const { videoURL } = this.state;
    if (videoURL) {
      const a = document.createElement("a");
      a.href = videoURL;
      a.download = "recording.webm";
      a.click();
    }
  };

  
  uploadVideo = async () => {
    const blob = new Blob(this.chunks, { type: "video/webm" });
    const formData = new FormData();
    formData.append("file", blob, "recording.webm");

    try {
      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      
    } catch (error) {
      console.log("Error uploading: " + error.message);
    }
  };

  render() {
    const { recording, videoURL, timer } = this.state;

    return (
      <div className="bg-container" > 
      <div className="m-2"> 
          <h1>Screen Recorder</h1>
          {!recording ? (
            <button
              onClick={this.startRecording} 
              className="btn btn-primary"
              
            >
              Start Recording
            </button>
          ) : (
            <button
              onClick={this.stopRecording}
              className="btn btn-primary"
            >
              Stop Recording ({timer}s)
            </button>
          )}
        </div> 
        

        {videoURL && (
          <div className="m-2" >
            <video
              src={videoURL} 
              style={{ width: "70%" }} 
              controls
              
            />
            <div >
              <button
                onClick={this.downloadVideo}
                 className="btn btn-primary m-2"
              >
                Download
              </button>
              <button
                onClick={this.uploadVideo}
                 className="btn btn-primary m-2" >
                Upload
              </button>
            </div> 
            

            
          </div> 
          

        )}
       
         <div className="m-2">
              <Link to="/recordings">
              <button className="btn btn-primary">Go to uploaded recordings</button>
              </Link>
              </div> 
      </div>
    );
  }
}

export default Recorder;

        