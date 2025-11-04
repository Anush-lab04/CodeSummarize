"use client"

import type React from "react"
import { useState, useRef } from "react"
import Editor from "@monaco-editor/react"
import { Upload, X, RotateCcw, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

const SAMPLE_C_CODE = `#include <stdio.h>
#include <stdlib.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`

export default function CCodeEditor() {
  const [code, setCode] = useState(SAMPLE_C_CODE)
  const [fileName, setFileName] = useState<string>("untitled.c")
  const [error, setError] = useState<string>("")
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (file: File) => {
    setError("")

    // Validate file type
    if (!file.name.endsWith(".c")) {
      setError("Only .c files are allowed. Please upload a valid C source file.")
      return
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit. Please upload a smaller file.")
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        setCode(content)
        setFileName(file.name)
      } catch {
        setError("Failed to read the file. Please try again.")
      }
    }
    reader.onerror = () => {
      setError("Failed to read the file. Please try again.")
    }
    reader.readAsText(file)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleClear = () => {
    setCode("")
    setFileName("untitled.c")
    setError("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleReset = () => {
    setCode(SAMPLE_C_CODE)
    setFileName("untitled.c")
    setError("")
  }

  const handleDownload = () => {
    const element = document.createElement("a")
    const file = new Blob([code], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = fileName
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">C Code Editor</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Edit, compile, and manage your C code directly in the browser
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Current file:</span>
            <span className="font-mono font-semibold text-foreground">{fileName}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 gap-6 overflow-hidden p-6">
        {/* File Upload Section */}
        <div className="flex w-full flex-col gap-6 lg:w-1/3">
          {/* Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
              isDragging ? "border-accent bg-accent/5" : "border-border bg-muted/50 hover:border-accent/50"
            }`}
          >
            <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
            <h3 className="mb-2 font-semibold text-foreground">Upload a C File</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Drag and drop your <span className="font-mono">.c</span> file here or click to browse
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".c"
              onChange={handleInputChange}
              className="hidden"
              aria-label="Upload C file"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              size="sm"
              className="cursor-pointer"
            >
              <Upload className="mr-2 h-4 w-4" />
              Select File
            </Button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/5 p-4">
              <div className="mt-0.5 h-5 w-5 flex-shrink-0">
                <X className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="font-semibold text-destructive">Error</p>
                <p className="mt-1 text-sm text-destructive/80">{error}</p>
              </div>
              <button
                onClick={() => setError("")}
                className="ml-auto flex-shrink-0 text-destructive/60 hover:text-destructive"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Info Box */}
          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <h4 className="font-semibold text-foreground">About</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>Upload .c files up to 10MB</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>Full C language syntax highlighting</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>Edit code directly in the editor</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>Download modified code</span>
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <Button onClick={handleDownload} variant="default" className="w-full" disabled={!code.trim()}>
              <Download className="mr-2 h-4 w-4" />
              Download Code
            </Button>
            <Button onClick={handleClear} variant="outline" className="w-full bg-transparent" disabled={!code.trim()}>
              <X className="mr-2 h-4 w-4" />
              Clear Editor
            </Button>
            <Button onClick={handleReset} variant="outline" className="w-full bg-transparent">
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset to Sample
            </Button>
          </div>
        </div>

        {/* Editor Section */}
        <div className="flex flex-1 flex-col lg:w-2/3">
          <div className="mb-3 flex items-center justify-between">
            <label htmlFor="editor" className="text-sm font-semibold text-foreground">
              Code Editor
            </label>
            <p className="text-xs text-muted-foreground">Monaco Editor • C Language Support</p>
          </div>
          <div id="editor" className="flex-1 overflow-hidden rounded-lg border border-border shadow-lg">
            <Editor
              height="100%"
              defaultLanguage="c"
              value={code}
              onChange={(value) => setCode(value || "")}
              theme="vs-dark"
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: "on",
                formatOnPaste: true,
                formatOnType: true,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-xs text-muted-foreground">
            <span>
              Lines: {code.split("\n").length} • Characters: {code.length}
            </span>
            <span className="font-mono">UTF-8</span>
          </div>
        </div>
      </div>
    </div>
  )
}
