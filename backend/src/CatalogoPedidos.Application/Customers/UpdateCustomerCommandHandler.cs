using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Net;

namespace CatalogoPedidos.Application.Customers;

public class UpdateCustomerCommandHandler : IRequestHandler<UpdateCustomerCommand, ApiResponse<CustomerDto>>
{
    private readonly ICustomerRepository _customerRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCustomerCommandHandler(ICustomerRepository customerRepository, IUnitOfWork unitOfWork)
    {
        _customerRepository = customerRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<CustomerDto>> Handle(UpdateCustomerCommand request, CancellationToken cancellationToken)
    {
        var customer = await _customerRepository.GetByIdAsync(request.Id);
        
        if (customer == null)
        {
            throw new ApiException(
                message: "Cliente não encontrado",
                statusCode: (int)HttpStatusCode.NotFound
            );
        }

        var existingCustomerByEmail = await _customerRepository.GetByEmailAsync(request.Email);
        if (existingCustomerByEmail != null && existingCustomerByEmail.Id != request.Id)
        {
            throw new ApiException(
                message: $"Cliente com e-mail {request.Email} já existe",
                statusCode: (int)HttpStatusCode.Conflict
            );
        }

        var existingCustomerByDocument = await _customerRepository.GetByDocumentAsync(request.Document);
        if (existingCustomerByDocument != null && existingCustomerByDocument.Id != request.Id)
        {
            throw new ApiException(
                message: $"Cliente com documento {request.Document} já existe",
                statusCode: (int)HttpStatusCode.Conflict
            );
        }

        customer.Update(request.Name, request.Email, request.Document);
        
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