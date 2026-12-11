using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Leave requests: faculty create and cancel their own; admins approve or reject.
public interface ILeaveService
{
    Task<List<LeaveRequestDto>> Mine(int staffId);
    Task<List<LeaveRequestDto>> ByStatus(LeaveStatus? status);
    Task<LeaveRequestDto> Create(int staffId, LeaveInput input);
    Task Cancel(int staffId, int id);
    Task<ApproveResult> Approve(int id, int adminId);
    Task<LeaveRequestDto> Reject(int id, int adminId, string? note);
}
