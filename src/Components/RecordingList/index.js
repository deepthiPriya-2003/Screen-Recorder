import { Component } from "react";

class RecordingList extends Component {
  state = {
      recordings: [],
    };
  

  componentDidMount() {
    this.fetchRecordings();
  }

  fetchRecordings = async () => {
    try {
      const response = await fetch("http://localhost:5000/recordings");
      if (!response.ok) {
        throw new Error("Failed to fetch recordings");
      }
      const data = await response.json();
      this.setState({ recordings: data });
    } catch (error) {
      console.error("Error fetching recordings:", error);
    }
  };

  render() {
    const { recordings } = this.state;

    return (
      <div>
        <h2>Uploaded Recordings</h2>
        <ul>
          {recordings.map((rec) => (
            <li key={rec.id} >
              <p>{rec.filename}</p>
              <a href={`http://localhost:5000/recordings/${rec.id}`}>{`http://localhost:5000/recordings/${rec.id}`}</a>
                
            </li>
          ))}
        </ul>
      </div>
    );
  }
}

export default RecordingList;
