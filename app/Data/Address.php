<?php

namespace App\Data;

final readonly class Address
{
    public function __construct(
        public string $cep,
        public string $street,
        public string $neighborhood,
        public string $city,
        public string $state,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromApi(array $data): self
    {
        $value = static fn (string $key): string => is_string($data[$key] ?? null) ? trim($data[$key]) : '';

        return new self(
            cep: (string) preg_replace('/\D/', '', $value('cep')),
            street: $value('street'),
            neighborhood: $value('neighborhood'),
            city: $value('city'),
            state: strtoupper($value('state')),
        );
    }

    /**
     * @return array{cep: string, street: string, neighborhood: string, city: string, state: string}
     */
    public function toArray(): array
    {
        return [
            'cep' => $this->cep,
            'street' => $this->street,
            'neighborhood' => $this->neighborhood,
            'city' => $this->city,
            'state' => $this->state,
        ];
    }
}
