<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('books', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Autor e categoria não podem sumir deixando livros órfãos.
            $table->foreignId('author_id')->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('publisher');
            $table->unsignedSmallInteger('publication_year');
            $table->unsignedInteger('pages');
            $table->char('isbn', 13)->unique();
            $table->text('synopsis')->nullable();
            $table->string('cover_path', 512)->nullable();
            $table->string('pdf_path')->nullable();
            $table->string('google_volume_id', 32)->nullable()->index();
            $table->timestamps();

            $table->index(['category_id', 'created_at']);
            $table->index('title');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('books');
    }
};
