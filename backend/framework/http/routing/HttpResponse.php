<?php declare(strict_types=1);

namespace Framework\Http\Routing;

final class HttpResponse
{
    private function __construct(
        private string $body   = '',
        private int $status    = 200,
        private array $headers = [],
    ) {
    }

    public static function json(mixed $data, int $status = 200): self
    {
        $body = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return new self($body === false ? '{}' : $body, $status, [
            'Content-Type' => 'application/json; charset=utf-8',
        ]);
    }

    public function send(): void
    {
        http_response_code($this->status);

        foreach ($this->headers as $name => $value) {
            header($name . ': ' . $value);
        }

        echo $this->body;
    }
}
