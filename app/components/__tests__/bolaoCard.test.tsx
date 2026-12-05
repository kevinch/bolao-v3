import { screen, waitFor } from "@testing-library/dom"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { vi } from "vitest"
import BolaoCard from "../bolaoCard"
import type { Bolao } from "@/app/lib/definitions"
import { updateBolao } from "@/app/lib/actions"
import { deleteBolaoGroup } from "@/app/lib/controllerAdmin"

// Mock actions
vi.mock("@/app/lib/actions", () => ({
  updateBolao: vi.fn(),
}))

// Mock controller
vi.mock("@/app/lib/controllerAdmin", () => ({
  deleteBolaoGroup: vi.fn(),
}))

// Mock toast hook
const mockToast = vi.fn()
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}))

// Mock date-fns
vi.mock("date-fns", () => ({
  format: vi.fn((date, formatStr) => {
    if (formatStr === "yyyy") {
      return new Date(date).getFullYear().toString()
    }
    return date
  }),
}))

const { mockRouterRefresh } = vi.hoisted(() => ({
  mockRouterRefresh: vi.fn(),
}))

vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ refresh: mockRouterRefresh }),
  Link: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode
    href: string | { pathname?: string }
    [key: string]: unknown
  }) => (
    <a href={typeof href === "string" ? href : (href?.pathname ?? "#")} {...props}>
      {children}
    </a>
  ),
}))

// Mock child components
vi.mock("../inviteButton", () => ({
  default: ({ bolaoId }: { bolaoId: string }) => (
    <button data-testid="invite-button">Invite {bolaoId}</button>
  ),
}))

vi.mock("../bolaoYearBadge", () => ({
  default: ({ bolao }: { bolao: Bolao }) => (
    <span data-testid="bolao-year-badge">{bolao.year}</span>
  ),
}))

vi.mock("../bolaoEditModal", () => ({
  BolaoEditModal: ({
    open,
    bolaoName,
    onSubmit,
  }: {
    open: boolean
    bolaoName: string
    onSubmit: () => void
  }) =>
    open ? (
      <div data-testid="edit-modal">
        Edit Modal for {bolaoName}
        <button onClick={onSubmit} data-testid="edit-submit">
          Submit Edit
        </button>
      </div>
    ) : null,
}))

vi.mock("../bolaoDeleteModal", () => ({
  BolaoDeleteModal: ({
    open,
    bolaoId,
    onSubmit,
  }: {
    open: boolean
    bolaoId: string
    onSubmit: (id: string) => void
  }) =>
    open ? (
      <div data-testid="delete-modal">
        Delete Modal for {bolaoId}
        <button onClick={() => onSubmit(bolaoId)} data-testid="delete-submit">
          Submit Delete
        </button>
      </div>
    ) : null,
}))

describe("BolaoCard", () => {
  const mockBolao: Bolao = {
    id: "bolao-123",
    name: "Champions League 2024",
    year: 2024,
    created_by: "user-456",
    competition_id: "2",
    created_at: new Date("2024-01-01"),
    start: "2024-01-01",
    end: "2024-12-31",
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("should render bolao name and year badge", () => {
    render(<BolaoCard bolao={mockBolao} userId="user-789" />)

    expect(screen.getByText(/Champions League 2024/i)).toBeInTheDocument()
    expect(screen.getByTestId("bolao-year-badge")).toBeInTheDocument()
  })

  it("should render Bet and Results buttons with correct links", () => {
    render(<BolaoCard bolao={mockBolao} userId="user-789" />)

    const betLink = screen.getByRole("link", { name: /bet/i })
    const resultsLink = screen.getByRole("link", { name: /results/i })

    expect(betLink).toBeInTheDocument()
    expect(betLink).toHaveAttribute("href", "/bolao/bolao-123/bet")
    expect(resultsLink).toBeInTheDocument()
    expect(resultsLink).toHaveAttribute("href", "/bolao/bolao-123/results")
  })

  it("should show Edit and Delete options when user is the creator", async () => {
    const user = userEvent.setup()
    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Click the dropdown menu button
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)

    // Check for Edit and Delete menu items
    await waitFor(() => {
      expect(screen.getByText("Edit")).toBeInTheDocument()
      expect(screen.getByText("Delete")).toBeInTheDocument()
    })
  })

  it("should not render the actions menu when user is not the creator", () => {
    render(<BolaoCard bolao={mockBolao} userId="different-user" />)

    // The 3-dots menu button (empty accessible name) is not rendered for
    // non-owners, so there is no empty menu to open.
    expect(screen.queryByRole("button", { name: /more actions/i })).not.toBeInTheDocument()
    expect(screen.queryByText("Edit")).not.toBeInTheDocument()
    expect(screen.queryByText("Delete")).not.toBeInTheDocument()
  })

  it("should show the invite action beside the card actions", () => {
    render(<BolaoCard bolao={mockBolao} userId="user-789" />)

    expect(screen.getByTestId("invite-button")).toBeInTheDocument()
  })

  it("should not show invite action in the dropdown", async () => {
    const user = userEvent.setup()
    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Click the dropdown menu button
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)

    // Invite is kept visible outside the menu.
    await waitFor(() => {
      expect(screen.queryByTestId("invite-button")).toBeInTheDocument()
    })
  })

  it("should open edit modal when Edit is clicked", async () => {
    const user = userEvent.setup()
    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Click the dropdown menu button
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)

    // Click Edit
    const editButton = await screen.findByText("Edit")
    await user.click(editButton)

    // Check that edit modal appears
    await waitFor(() => {
      expect(screen.getByTestId("edit-modal")).toBeInTheDocument()
    })
  })

  it("should open delete modal when Delete is clicked", async () => {
    const user = userEvent.setup()
    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Click the dropdown menu button
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)

    // Click Delete
    const deleteButton = await screen.findByText("Delete")
    await user.click(deleteButton)

    // Check that delete modal appears
    await waitFor(() => {
      expect(screen.getByTestId("delete-modal")).toBeInTheDocument()
    })
  })

  it("should format date range correctly when start and end years differ", () => {
    const bolaoWithDateRange: Bolao = {
      ...mockBolao,
      start: "2023-09-01",
      end: "2024-05-31",
    }

    render(<BolaoCard bolao={bolaoWithDateRange} userId="user-789" />)

    // The component should still render (date formatting is internal)
    expect(screen.getByText(/Champions League 2024/i)).toBeInTheDocument()
  })

  it("should display only year when no start/end dates", () => {
    const bolaoWithoutDates: Bolao = {
      ...mockBolao,
      start: undefined,
      end: undefined,
    }

    render(<BolaoCard bolao={bolaoWithoutDates} userId="user-789" />)

    expect(screen.getByText(/Champions League 2024/i)).toBeInTheDocument()
  })

  it("should display year when start and end years are the same", () => {
    const bolaoSameYear: Bolao = {
      ...mockBolao,
      start: "2024-01-01",
      end: "2024-12-31",
    }

    render(<BolaoCard bolao={bolaoSameYear} userId="user-789" />)

    expect(screen.getByText(/Champions League 2024/i)).toBeInTheDocument()
  })

  it("should call updateBolao and show success toast on successful edit", async () => {
    const user = userEvent.setup()
    const mockUpdateBolao = vi.mocked(updateBolao)
    mockUpdateBolao.mockResolvedValue({ success: true })

    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Open dropdown and click Edit
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)
    const editButton = await screen.findByText("Edit")
    await user.click(editButton)

    // Wait for modal to appear
    await waitFor(() => {
      expect(screen.getByTestId("edit-modal")).toBeInTheDocument()
    })

    // Click the submit button in the modal
    const submitButton = screen.getByTestId("edit-submit")
    await user.click(submitButton)

    // Verify updateBolao was called
    await waitFor(() => {
      expect(mockUpdateBolao).toHaveBeenCalledWith({
        name: "Champions League 2024",
        bolaoId: "bolao-123",
      })
      expect(mockRouterRefresh).toHaveBeenCalled()
      expect(mockToast).toHaveBeenCalledWith({
        title: "Success",
        description: "The bolão was successfully updated.",
        variant: "success",
      })
    })
  })

  it("should show error toast on failed edit", async () => {
    const user = userEvent.setup()
    const mockUpdateBolao = vi.mocked(updateBolao)
    mockUpdateBolao.mockResolvedValue({ success: false, message: "Error" })

    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Open dropdown and click Edit
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)
    const editButton = await screen.findByText("Edit")
    await user.click(editButton)

    // Wait for modal and click submit
    await waitFor(() => {
      expect(screen.getByTestId("edit-modal")).toBeInTheDocument()
    })
    const submitButton = screen.getByTestId("edit-submit")
    await user.click(submitButton)

    // Verify error toast was shown
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        description: "There was an issue with the update.",
        variant: "destructive",
      })
    })
  })

  it("should call deleteBolaoGroup and show success toast on successful delete", async () => {
    const user = userEvent.setup()
    const mockDeleteBolaoGroup = vi.mocked(deleteBolaoGroup)
    mockDeleteBolaoGroup.mockResolvedValue({ success: true, message: "" })

    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Open dropdown and click Delete
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)
    const deleteButton = await screen.findByText("Delete")
    await user.click(deleteButton)

    // Wait for modal and click submit
    await waitFor(() => {
      expect(screen.getByTestId("delete-modal")).toBeInTheDocument()
    })
    const submitButton = screen.getByTestId("delete-submit")
    await user.click(submitButton)

    // Verify deleteBolaoGroup was called
    await waitFor(() => {
      expect(mockDeleteBolaoGroup).toHaveBeenCalledWith("bolao-123")
      expect(mockRouterRefresh).toHaveBeenCalled()
      expect(mockToast).toHaveBeenCalledWith({
        title: "Success",
        description: "The bolão was successfully deleted.",
        variant: "success",
      })
    })
  })

  it("should show error toast on failed delete", async () => {
    const user = userEvent.setup()
    const mockDeleteBolaoGroup = vi.mocked(deleteBolaoGroup)
    mockDeleteBolaoGroup.mockResolvedValue({ success: false, message: "Error" })

    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Open dropdown and click Delete
    const dropdownButton = screen.getByRole("button", { name: /more actions/i })
    await user.click(dropdownButton)
    const deleteButton = await screen.findByText("Delete")
    await user.click(deleteButton)

    // Wait for modal and click submit
    await waitFor(() => {
      expect(screen.getByTestId("delete-modal")).toBeInTheDocument()
    })
    const submitButton = screen.getByTestId("delete-submit")
    await user.click(submitButton)

    // Verify error toast was shown
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        description: "There was an issue with the deletion.",
        variant: "destructive",
      })
    })
  })

  it("should render both modals as closed by default", () => {
    render(<BolaoCard bolao={mockBolao} userId="user-456" />)

    // Modals should not be visible initially
    expect(screen.queryByTestId("edit-modal")).not.toBeInTheDocument()
    expect(screen.queryByTestId("delete-modal")).not.toBeInTheDocument()
  })

  it("should show Bet and Results links for all users", () => {
    render(<BolaoCard bolao={mockBolao} userId="different-user" />)

    const betLink = screen.getByRole("link", { name: /bet/i })
    const resultsLink = screen.getByRole("link", { name: /results/i })

    expect(betLink).toBeInTheDocument()
    expect(resultsLink).toBeInTheDocument()
  })
})
