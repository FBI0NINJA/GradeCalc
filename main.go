// GradeCalc is a small desktop app for weighted grades.
// It serves the interface from the binary itself and opens the default browser.
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os/exec"
	"runtime"
	"time"
)

//go:embed web
var embedded embed.FS

func main() {
	web, err := fs.Sub(embedded, "web")
	if err != nil {
		log.Fatal(err)
	}

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		log.Fatal(err)
	}
	port := listener.Addr().(*net.TCPAddr).Port
	url := fmt.Sprintf("http://127.0.0.1:%d/", port)

	go func() {
		time.Sleep(350 * time.Millisecond)
		openBrowser(url)
	}()

	log.Printf("GradeCalc is running at %s", url)
	if err := http.Serve(listener, http.FileServer(http.FS(web))); err != nil {
		log.Fatal(err)
	}
}

// openBrowser hands the address to the default browser of the system.
func openBrowser(url string) {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}
