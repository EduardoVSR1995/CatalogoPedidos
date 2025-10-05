using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Net;

namespace CatalogoPedidos.Application.Customers;

public class CreateCustomerCommandHandler : IRequestHandler<CreateCustomerCommand, ApiResponse<CustomerDto>> 
{
    private readonly ICustomerRepository _customerRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateCustomerCommandHandler(ICustomerRepository customerRepository, IUnitOfWork unitOfWork)
    {
        _customerRepository = customerRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<CustomerDto>> Handle(CreateCustomerCommand request, CancellationToken cancellationToken)
    {
        var existingCustomerByEmail = await _customerRepository.GetByEmailAsync(request.Email);
        if (existingCustomerByEmail != null)
        {
            throw new ApiException(
                message: $"Cliente com e-mail {request.Email} já existe",
                statusCode: (int)HttpStatusCode.Conflict
            );
        }

        var existingCustomerByDocument = await _customerRepository.GetByDocumentAsync(request.Document);
        if (existingCustomerByDocument != null)
        {
            throw new ApiException(
                message: $"Cliente com documento {request.Document} já existe",
                statusCode: (int)HttpStatusCode.Conflict
            );

        }

        var customer = new Customer(request.Name, request.Email, request.Document);
        
        await _customerRepository.AddAsync(customer);
        await _unitOfWork.SaveChangesAsync();

        var customerDto = new CustomerDto
        {
            Id = customer.Id,
            Name = customer.Name,
            Email = customer.Email,
            Document = customer.Document,
            CreatedAt = customer.CreatedAt
        };

        return ApiResponse<CustomerDto>.Success(customerDto);
    }
}