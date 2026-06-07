import { useEffect, useMemo, useState } from "react";
import Icon from "../components/Icon";
import Pagination from "../components/Pagination";
import { AddCustomerModal } from "../components/Modals";
import { authApi, bookingsApi, extractMessage } from "../logic";
import { LucideHome, PhoneCall } from "lucide-react";

const PAGE_SIZE = 9;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const shortWeekday = date
    .toLocaleDateString("en-GB", { weekday: "short" })
    .slice(0, 2);
  const dayMonth = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
  return `${shortWeekday},${dayMonth}`;
};

function extractCustomerFromBooking(booking = {}, index = 0) {
  const owner =
    booking.user ||
    booking.customer ||
    booking.owner ||
    booking.requestedBy ||
    booking.pet?.owner ||
    {};

  const name =
    owner.fullName ||
    owner.name ||
    booking.userName ||
    booking.customerName ||
    booking.ownerName ||
    `Customer ${index + 1}`;

  const email =
    owner.email ||
    booking.userEmail ||
    booking.customerEmail ||
    booking.ownerEmail ||
    "";

  const phone =
    owner.phoneNumber ||
    owner.phone ||
    booking.phoneNumber ||
    booking.contactPhone ||
    "—";

  const address =
    owner.address ||
    booking.address ||
    booking.lastSeenLocation ||
    "Ha noi, Str 110 Tran phu";

  const id =
    owner.id ||
    booking.userId ||
    booking.ownerId ||
    booking.customerId ||
    email ||
    `${name}-${index + 1}`;

  return { id: String(id), name, email, phone, address };
}

function toCustomerRows(bookings = []) {
  const grouped = new Map();

  bookings.forEach((booking, index) => {
    const customer = extractCustomerFromBooking(booking, index);
    if (!grouped.has(customer.id)) {
      grouped.set(customer.id, {
        id: customer.id,
        profileId: String(customer.id).slice(0, 5).toUpperCase(),
        owner: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        date: formatDate(booking?.createdAt || booking?.date),
        pet: "",
        service: booking?.reason || booking?.visitReason || "Vaccination",
        note: booking?.note || "Note",
        bookings: [],
        timestamp: 0,
      });
    }

    const row = grouped.get(customer.id);
    row.bookings.push(booking);
  });

  return [...grouped.values()].map((row) => {
    const petNames = row.bookings
      .map((item) => item?.petName || item?.pet?.name || "")
      .filter(Boolean);
    const uniquePetNames = [...new Set(petNames)];
    const latest = [...row.bookings].sort((a, b) => {
      const aDate = new Date(a?.date || a?.createdAt || 0).getTime();
      const bDate = new Date(b?.date || b?.createdAt || 0).getTime();
      return bDate - aDate;
    })[0];

    const latestTime = new Date(
      latest?.createdAt || latest?.date || 0,
    ).getTime();

    return {
      ...row,
      date: formatDate(latest?.createdAt || latest?.date),
      pet: uniquePetNames.length ? uniquePetNames.join(", ") : "Dog(2), cat",
      service: latest?.reason || latest?.visitReason || "Vaccination",
      note: latest?.note || "Note",
      totalRequests: row.bookings.length,
      timestamp: Number.isNaN(latestTime) ? 0 : latestTime,
      bookings: row.bookings,
    };
  });
}

const csvEscape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export default function CustomersListPage({ onSelectCustomer }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customers, setCustomers] = useState([]);
  const [sortNewestFirst, setSortNewestFirst] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [addCustomerError, setAddCustomerError] = useState("");

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");
      const bookings = await bookingsApi.getVetBookings();
      setCustomers(toCustomerRows(bookings));
    } catch (err) {
      setError(
        extractMessage(err?.payload) ||
          err?.message ||
          "Unable to load customers from booking requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return customers;
    return customers.filter((customer) => {
      const haystack = [
        customer.owner,
        customer.profileId,
        customer.phone,
        customer.email,
        customer.pet,
        customer.service,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [customers, search]);

  const sortedCustomers = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      if (sortNewestFirst) return b.timestamp - a.timestamp;
      return a.owner.localeCompare(b.owner);
    });
    return copy;
  }, [filtered, sortNewestFirst]);

  const totalPages = Math.max(1, Math.ceil(sortedCustomers.length / PAGE_SIZE));
  const paged = sortedCustomers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const exportCustomers = () => {
    const headers = [
      "Profile ID",
      "Date",
      "Owner",
      "Pet",
      "PhoneNumber",
      "Address",
      "Service",
      "Note",
    ];
    const lines = sortedCustomers.map((item) =>
      [
        item.profileId,
        item.date,
        item.owner,
        item.pet,
        item.phone,
        item.address,
        item.service,
        item.note,
      ]
        .map(csvEscape)
        .join(","),
    );
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "customers-management.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const createCustomer = async (form) => {
    try {
      setSavingCustomer(true);
      setAddCustomerError("");
      await authApi.register(form);
      return true;
    } catch (err) {
      setAddCustomerError(
        extractMessage(err?.payload) ||
          err?.message ||
          "Unable to create customer account.",
      );
      return false;
    } finally {
      setSavingCustomer(false);
    }
  };

  const shownCount = Math.min(page * PAGE_SIZE, sortedCustomers.length);

  return (
    <div className="space-y-4 ">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-[420px]">
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search"
            className="w-full py-3 px-5 pr-11 rounded-full border border-[#d6dfe5] bg-[#f7f7f8] text-sm outline-none focus:border-teal transition-colors"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
            <Icon name="search" size={17} />
          </span>
        </div>

        <div className="ml-auto flex gap-2 flex-wrap">
          <button className="cm-action-pill" type="button">
            <Icon name="eye" size={15} />
            Show {shownCount}/{sortedCustomers.length}
          </button>
          
          
          <button
            className="cm-action-pill"
            type="button"
            onClick={exportCustomers}
          >
            <Icon name="export" size={15} />
            Export
          </button>
          <button
            className="cm-action-pill active"
            type="button"
            onClick={() => {
              setAddCustomerError("");
              setShowAddModal(true);
            }}
          >
            <Icon name="plus" size={14} />
            Add new
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 text-red-600 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className=" overflow-hidden  py-3">
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading customer requests...
          </div>
        ) : !sortedCustomers.length ? (
          <div className="py-16 text-center text-gray-500">
            No customers found from vet bookings.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto ">
              <table className="w-full ">
                <tbody>
                  {paged.map((customer, index) => (
                    <tr
                      key={customer.id}
                      onClick={() => {
                        setSelected(customer.id);
                        onSelectCustomer?.(customer);
                      }}
                      className={`cursor-pointer bg-white flex flex-col  
                        
                      `}
                    >
                      <td className="cm-table-cell font-semibold">
                        <span className="text-teal text-lg " >{customer.owner}</span> #{customer.profileId}
                      </td>

                     
                      <td className="cm-table-cell whitespace-nowrap">
                        Derniere reservation : {customer.date}
                      </td>
                      <td className="cm-table-cell max-w-[170px] truncate">
                        Animal : {customer.pet}
                      </td>
                      <td className="cm-table-cell flex items-center gap-3 whitespace-nowrap">
                       <PhoneCall size={14} /> {customer.phone}
                      </td>
                      <td className="cm-table-cell flex items-center gap-3 max-w-[220px] truncate">
                        <LucideHome size={14} /> {customer.address}
                      </td>
                      <td className="cm-table-cell max-w-[170px] truncate">
                        {customer.service}
                      </td>
                      <br/>
                     
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination current={page} total={totalPages} onChange={setPage} />
          </>
        )}
      </div>

      {showAddModal && (
        <AddCustomerModal
          onClose={() => {
            setShowAddModal(false);
            setAddCustomerError("");
          }}
          onSubmit={createCustomer}
          loading={savingCustomer}
          error={addCustomerError}
        />
      )}
    </div>
  );
}
