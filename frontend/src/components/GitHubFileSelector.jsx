import React, { useState } from "react";
import axios from "axios";

const GitHubFileSelector = () => {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [testCode, setTestCode] = useState(null);

  const fetchFiles = async () => {
    try {
      // Add input validation
      if (!owner || !owner.trim() || !repo || !repo.trim()) {
        setError("Please provide both owner and repository names");
        return;
      }

      // Enhanced repository name validation
      const repoPattern = /^[a-zA-Z0-9\-_.]+$/;
      if (!repoPattern.test(owner) || !repoPattern.test(repo)) {
        setError("Invalid repository or owner name format");
        return;
      }

      setLoading(true);
      setError("");

      // Update API call with error handling
      const res = await axios.get(`http://localhost:5000/api/github/files`, {
        params: { owner, repo },
        headers: {
          Accept: "application/json",
          "Cache-Control": "no-cache",
        },
      });

      if (res.data && Array.isArray(res.data)) {
        setFiles(res.data);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Repository fetch error:", err);
      setError(
        `Could not fetch files: ${
          err.response?.data?.message ||
          "Please check repository access permissions"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = (filePath) => {
    setSelectedFiles((prev) =>
      prev.includes(filePath)
        ? prev.filter((f) => f !== filePath)
        : [...prev, filePath]
    );
  };

  const generateSummary = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/ai/summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ selectedFiles }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to generate summary");
      }

      const data = await response.json();
      setSummaries(data);
    } catch (error) {
      console.error("Summary generation error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateCode = async (file, summary) => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.post(
        "http://localhost:5000/api/ai/generate-code",
        {
          file,
          summary,
        }
      );
      setTestCode(res.data);
    } catch (err) {
      setError("Failed to generate code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">GitHub File Selector</h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="GitHub Owner"
          className="border p-2 w-1/2"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
        />
        <input
          type="text"
          placeholder="Repo Name"
          className="border p-2 w-1/2"
          value={repo}
          onChange={(e) => setRepo(e.target.value)}
        />
        <button
          onClick={fetchFiles}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Fetch Files
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {files.length > 0 && (
        <div className="border rounded p-4 max-h-80 overflow-y-scroll">
          <p className="font-semibold mb-2">Select files:</p>
          <ul className="space-y-1">
            {files.map((file) => (
              <li key={file.path}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedFiles.includes(file.path)}
                    onChange={() => handleCheck(file.path)}
                  />
                  <span className="text-sm">{file.path}</span>
                </label>
              </li>
            ))}
          </ul>

          {selectedFiles.length > 0 && (
            <button
              onClick={generateSummary}
              className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Generate Test Case Summary
            </button>
          )}
        </div>
      )}

      {summaries.length > 0 && (
        <div className="mt-6 border-t pt-4">
          <h3 className="text-lg font-bold mb-2">Generated Summaries:</h3>
          <ul className="space-y-3">
            {summaries.map((s, idx) => (
              <li key={idx} className="border rounded p-2">
                <p>
                  <strong>{s.file}:</strong> {s.summary}
                </p>
                <button
                  className="mt-2 bg-purple-600 text-white px-3 py-1 rounded"
                  onClick={() => generateCode(s.file, s.summary)}
                >
                  Generate Test Code
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {testCode && (
        <div className="mt-6 border-t pt-4">
          <h3 className="text-lg font-bold mb-2">
            Generated Code for: {testCode.file}
          </h3>
          <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm whitespace-pre-wrap">
            {testCode.code}
          </pre>
        </div>
      )}
    </div>
  );
};

export default GitHubFileSelector;
