<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Fiches clients du lot 3 (cahier des charges §5.4, §15.2 ; DEC-021) :
 * nom et téléphone obligatoires ; prénom, e-mail, adresse, pièce d'identité
 * et notes facultatifs. Aucun client fictif n'est créé par les seeders.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('first_name', 100)->nullable();
            $table->string('last_name', 100);
            $table->string('phone', 30)->index();
            $table->string('email', 255)->nullable();
            $table->string('address', 255)->nullable();
            $table->string('identity_document_type', 50)->nullable();
            $table->string('identity_document_number', 50)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('last_name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
