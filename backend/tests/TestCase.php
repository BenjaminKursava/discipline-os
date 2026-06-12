<?php

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    /**
     * Authenticate as the given user for Sanctum-protected API routes.
     * Returns $this so calls can be chained: $this->loginAs($u)->getJson(...).
     */
    protected function loginAs(User $user): static
    {
        Sanctum::actingAs($user, ['*']);

        return $this;
    }
}
