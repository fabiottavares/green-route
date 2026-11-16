package env

import (
	"bufio"
	"os"
	"strings"
)

func LoadEnv() error {
	f, err := os.Open(".env")
	if err != nil {
		return err
	}
	defer func(f *os.File) {
		err := f.Close()
		if err != nil {

		}
	}(f)

	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		err := os.Setenv(strings.TrimSpace(key), strings.TrimSpace(value))
		if err != nil {
			return err
		}
	}
	return scanner.Err()
}
