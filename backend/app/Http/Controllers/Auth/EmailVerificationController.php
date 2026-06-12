<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    /**
     * Handle the signed verification link from the email, mark the user
     * verified, then redirect back to the SPA with a status flag.
     *
     * Route is signed (see AppServiceProvider) and validated by the
     * 'signed' middleware on the route definition.
     */
    public function verify(Request $request, int $id, string $hash): RedirectResponse
    {
        $frontend = rtrim(config('app.frontend_url'), '/');
        $user = User::findOrFail($id);

        // Guard against tampered hashes.
        if (! hash_equals($hash, sha1($user->getEmailForVerification()))) {
            return redirect("{$frontend}/verify-email?status=invalid");
        }

        if ($user->hasVerifiedEmail()) {
            return redirect("{$frontend}/verify-email?status=already");
        }

        if ($user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        return redirect("{$frontend}/verify-email?status=success");
    }
}
