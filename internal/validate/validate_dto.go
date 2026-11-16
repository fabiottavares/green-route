package validation

import (
	"fmt"
	"reflect"
	"strings"
)

func ValidateRequired(input any) error {
	value := reflect.ValueOf(input)

	if value.Kind() == reflect.Pointer {
		if value.IsNil() {
			return fmt.Errorf("input cannot be nil")
		}

		value = value.Elem()
	}

	if value.Kind() != reflect.Struct {
		return fmt.Errorf("input must be a struct")
	}

	var missing []string

	for i := 0; i < value.NumField(); i++ {
		field := value.Field(i)
		fieldType := value.Type().Field(i)

		if field.IsZero() {
			missing = append(missing, fieldType.Name)
		}
	}

	if len(missing) > 0 {
		return fmt.Errorf("%s is required", strings.Join(missing, ", "))
	}

	return nil
}
