using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookLibrary.Api.Data;
using BookLibrary.Api.DTOs;
using BookLibrary.Api.Models;
using Microsoft.AspNetCore.Authorization;

namespace BookLibrary.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private readonly AppDbContext _context;

    public BooksController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookDto>>> GetBooks([FromQuery] string? status)
    {
        var query = _context.Books.AsQueryable();

        if (!string.IsNullOrEmpty(status))
        {
            if (Enum.TryParse<BookStatus>(status, true, out var bookStatus))
                query = query.Where(b => b.Status == bookStatus);
            else
                return BadRequest($"Μη έγκυρο status: {status}");
        }

        var books = await query.ToListAsync();

        return Ok(books.Select(b => new BookDto
        {
            Id = b.Id,
            Title = b.Title,
            Description = b.Description,
            Status = b.Status.ToString(),
            Genre = b.Genre.ToString(),
            DueDate = b.DueDate,
            CreatedAt = b.CreatedAt,
            CoverImageUrl = b.CoverImageUrl
        }));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BookDto>> GetBook(int id)
    {
        var book = await _context.Books.FindAsync(id);

        if (book == null)
            return NotFound();

        return Ok(new BookDto
        {
            Id = book.Id,
            Title = book.Title,
            Description = book.Description,
            Status = book.Status.ToString(),
            Genre = book.Genre.ToString(),
            DueDate = book.DueDate,
            CreatedAt = book.CreatedAt,
            CoverImageUrl = book.CoverImageUrl
        });
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<BookDto>> CreateBook(CreateBookDto dto)
    {
        if (!Enum.TryParse<BookStatus>(dto.Status, true, out var status))
            return BadRequest($"Μη έγκυρο status: {dto.Status}");

        if (!Enum.TryParse<BookGenre>(dto.Genre, true, out var genre))
            return BadRequest($"Μη έγκυρο genre: {dto.Genre}");

        var book = new Book
        {
            Title = dto.Title,
            Description = dto.Description,
            Status = status,
            Genre = genre,
            DueDate = dto.DueDate,
            CreatedAt = DateTime.UtcNow,
            CoverImageUrl = dto.CoverImageUrl
        };

        _context.Books.Add(book);
        await _context.SaveChangesAsync();

        var result = new BookDto
        {
            Id = book.Id,
            Title = book.Title,
            Description = book.Description,
            Status = book.Status.ToString(),
            Genre = book.Genre.ToString(),
            DueDate = book.DueDate,
            CreatedAt = book.CreatedAt,
            CoverImageUrl = book.CoverImageUrl
        };

        return CreatedAtAction(nameof(GetBook), new { id = book.Id }, result);
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> UpdateBook(int id, UpdateBookDto dto)
    {
        var book = await _context.Books.FindAsync(id);

        if (book == null)
            return NotFound();

        if (!Enum.TryParse<BookStatus>(dto.Status, true, out var status))
            return BadRequest($"Μη έγκυρο status: {dto.Status}");

        if (!Enum.TryParse<BookGenre>(dto.Genre, true, out var genre))
            return BadRequest($"Μη έγκυρο genre: {dto.Genre}");

        book.Title = dto.Title;
        book.Description = dto.Description;
        book.Status = status;
        book.Genre = genre;
        book.DueDate = dto.DueDate;
        book.CoverImageUrl = dto.CoverImageUrl;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await _context.Books.FindAsync(id);

        if (book == null)
            return NotFound();

        _context.Books.Remove(book);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}