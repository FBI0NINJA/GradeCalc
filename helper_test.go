package main

import (
	"io"
	"net/http"
	"strings"
)

// ioCopy reads a response body into the builder.
func ioCopy(buf *strings.Builder, resp *http.Response) (int64, error) {
	return io.Copy(buf, resp.Body)
}
