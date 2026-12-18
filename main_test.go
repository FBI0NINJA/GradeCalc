package main

import (
	"io/fs"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestEmbeddedAssets(t *testing.T) {
	web, err := fs.Sub(embedded, "web")
	if err != nil {
		t.Fatalf("web folder missing from the binary: %v", err)
	}
	for _, name := range []string{"index.html", "app.css", "app.js"} {
		data, err := fs.ReadFile(web, name)
		if err != nil {
			t.Fatalf("%s is not embedded: %v", name, err)
		}
		if len(data) == 0 {
			t.Fatalf("%s is empty", name)
		}
	}
}

func TestServesTheInterface(t *testing.T) {
	web, err := fs.Sub(embedded, "web")
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(http.FileServer(http.FS(web)))
	defer server.Close()

	resp, err := http.Get(server.URL + "/")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("index returned %d", resp.StatusCode)
	}

	buf := new(strings.Builder)
	if _, err := ioCopy(buf, resp); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(buf.String(), "app.js") {
		t.Fatalf("the page does not load the script")
	}
}
