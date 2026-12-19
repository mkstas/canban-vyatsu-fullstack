<?php declare(strict_types=1);

namespace Framework\Http\Validation;

final class Validator
{
    private array $errors = [];
    private array $validated = [];

    public function __construct(
        private array $data,
        private array $rules,
    ) {
        $this->validate();
    }

    public function fails(): bool
    {
        return $this->errors !== [];
    }

    public function errors(): array
    {
        return $this->errors;
    }

    public function validated(): array
    {
        return $this->validated;
    }

    private function validate(): void
    {
        foreach ($this->rules as $field => $ruleSet) {
            $rules = is_string($ruleSet) ? explode('|', $ruleSet) : (array) $ruleSet;
            $value = $this->data[$field] ?? null;
            $isRequired = $this->hasRule($rules, 'required');
            $isNullable = $this->hasRule($rules, 'nullable');
            $present = array_key_exists($field, $this->data) && $value !== null && $value !== '';

            if (!$present) {
                if ($isRequired) {
                    $this->addError($field, 'required');
                    continue;
                }

                if ($isNullable && array_key_exists($field, $this->data)) {
                    $this->validated[$field] = null;
                }

                continue;
            }

            $parsed = $this->castAndValidate($field, $value, $rules);

            if (!isset($this->errors[$field])) {
                $this->validated[$field] = $parsed;
            }
        }
    }

    private function castAndValidate(string $field, mixed $value, array $rules): mixed
    {
        $type = $this->typeRule($rules);

        if ($type === 'int' || $type === 'integer') {
            if (filter_var($value, FILTER_VALIDATE_INT) === false) {
                $this->addError($field, 'integer');
                return $value;
            }
            $value = (int) $value;
        } elseif ($type === 'numeric') {
            if (!is_numeric($value)) {
                $this->addError($field, 'numeric');
                return $value;
            }
            $value = $value + 0;
        } elseif ($type === 'bool' || $type === 'boolean') {
            $parsed = filter_var($value, FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE);
            if ($parsed === null) {
                $this->addError($field, 'boolean');
                return $value;
            }
            $value = $parsed;
        } elseif ($type === 'email') {
            if (!is_string($value) || filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
                $this->addError($field, 'email');
                return $value;
            }
            $value = trim($value);
        } elseif ($type === 'array') {
            if (!is_array($value)) {
                $this->addError($field, 'array');
                return $value;
            }
        } else {
            if (is_array($value) || is_object($value)) {
                $this->addError($field, 'string');
                return $value;
            }
            $value = (string) $value;
        }

        foreach ($rules as $rule) {
            [$name, $param] = $this->parseRule($rule);

            if (in_array($name, ['required', 'nullable', 'string', 'int', 'integer', 'numeric', 'bool', 'boolean', 'email', 'array'], true)) {
                continue;
            }

            switch ($name) {
                case 'min':
                    $limit = (int) $param;
                    if (is_int($value) || is_float($value)) {
                        if ($value < $limit) {
                            $this->addError($field, 'min', ['min' => $limit]);
                        }
                    } elseif (is_string($value) && mb_strlen($value) < $limit) {
                        $this->addError($field, 'min', ['min' => $limit]);
                    } elseif (is_array($value) && count($value) < $limit) {
                        $this->addError($field, 'min', ['min' => $limit]);
                    }
                    break;
                case 'max':
                    $limit = (int) $param;
                    if (is_int($value) || is_float($value)) {
                        if ($value > $limit) {
                            $this->addError($field, 'max', ['max' => $limit]);
                        }
                    } elseif (is_string($value) && mb_strlen($value) > $limit) {
                        $this->addError($field, 'max', ['max' => $limit]);
                    } elseif (is_array($value) && count($value) > $limit) {
                        $this->addError($field, 'max', ['max' => $limit]);
                    }
                    break;
                case 'in':
                    $allowed = $param === null ? [] : explode(',', $param);
                    $check = is_bool($value) ? ($value ? '1' : '0') : (string) $value;
                    if (!in_array($check, $allowed, true)) {
                        $this->addError($field, 'in', ['in' => $allowed]);
                    }
                    break;
                case 'regex':
                    if (!is_string($value) || preg_match((string) $param, $value) !== 1) {
                        $this->addError($field, 'regex');
                    }
                    break;
            }
        }

        return $value;
    }

    private function addError(string $field, string $rule, array $meta = []): void
    {
        $this->errors[$field][] = array_merge(['rule' => $rule], $meta);
    }

    private function parseRule(mixed $rule): array
    {
        if (!is_string($rule)) {
            return [(string) $rule, null];
        }

        $parts = explode(':', $rule, 2);
        return [$parts[0], $parts[1] ?? null];
    }

    private function hasRule(array $rules, string $name): bool
    {
        foreach ($rules as $rule) {
            [$ruleName] = $this->parseRule($rule);
            if ($ruleName === $name) {
                return true;
            }
        }

        return false;
    }

    private function typeRule(array $rules): ?string
    {
        foreach (['int', 'integer', 'numeric', 'bool', 'boolean', 'email', 'array', 'string'] as $type) {
            if ($this->hasRule($rules, $type)) {
                return $type;
            }
        }

        return null;
    }
}
