import React, { useState } from "react";
import { Input, Table, Select, Radio } from "antd";
import search from "../assets/search.svg";
import { parse } from "papaparse";
import { toast } from "react-toastify";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, cleanCsvRow } from "../budget";
const { Option } = Select;

const TransactionSearch = ({
  transactions,
  exportToCsv,
  addTransaction,
  fetchTransactions,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sortKey, setSortKey] = useState("");

  // Reads a CSV made by "Export to CSV" (columns name, type, date, amount, tag).
  // Rows that aren't a valid income or expense are skipped and counted, not saved.
  function importFromCsv(event) {
    event.preventDefault();
    const file = event.target.files && event.target.files[0];
    const input = event.target;
    if (!file) return;
    parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async function (results) {
        let added = 0;
        let skipped = 0;
        for (const row of results.data) {
          const transaction = cleanCsvRow(row);
          if (!transaction) {
            skipped++;
            continue;
          }
          const ok = await addTransaction(transaction, true);
          if (ok === false) skipped++;
          else added++;
        }
        if (added > 0) toast.success(`Added ${added} transaction${added === 1 ? "" : "s"}`);
        if (skipped > 0) toast.warn(`Skipped ${skipped} row${skipped === 1 ? "" : "s"} that weren't valid`);
        if (added === 0 && skipped === 0) toast.info("That file had no transactions in it.");
        fetchTransactions();
        input.value = "";
      },
      error: function (error) {
        toast.error(`Couldn't read that file: ${error.message}`);
        input.value = "";
      },
    });
  }

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
    },
    {
      title: "Category",
      dataIndex: "tag",
      key: "tag",
    },
  ];

  const filteredTransactions = transactions.filter((transaction) => {
    const searchMatch = searchTerm
      ? transaction.name.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    const tagMatch = selectedTag ? transaction.tag === selectedTag : true;
    const typeMatch = typeFilter ? transaction.type === typeFilter : true;

    return searchMatch && tagMatch && typeMatch;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (sortKey === "date") {
      return new Date(a.date) - new Date(b.date);
    } else if (sortKey === "amount") {
      return a.amount - b.amount;
    } else {
      return 0;
    }
  });

  const dataSource = sortedTransactions.map((transaction, index) => ({
    key: index,
    ...transaction,
  }));

  return (
    <div
      style={{
        width: "100%",
        padding: "0rem 2rem",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "1rem",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <div className="input-flex">
          <img src={search} width="16" alt="" />
          <input
            placeholder="Search by Name"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          className="select-input"
          onChange={(value) => setTypeFilter(value)}
          value={typeFilter}
          placeholder="Filter"
          allowClear
        >
          <Option value="">All</Option>
          <Option value="income">Income</Option>
          <Option value="expense">Expense</Option>
        </Select>
      </div>

      <Select
        className="select-input"
        style={{ marginTop: "1rem" }}
        onChange={(value) => setSelectedTag(value || "")}
        value={selectedTag || undefined}
        placeholder="Filter by category"
        allowClear
        aria-label="Filter by category"
      >
        {[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((category) => (
          <Option key={category} value={category}>{category}</Option>
        ))}
      </Select>
      <div className="my-table">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          <h2>My Transactions</h2>

          <Radio.Group
            className="input-radio"
            onChange={(e) => setSortKey(e.target.value)}
            value={sortKey}
          >
            <Radio.Button value="">No Sort</Radio.Button>
            <Radio.Button value="date">Sort by Date</Radio.Button>
            <Radio.Button value="amount">Sort by Amount</Radio.Button>
          </Radio.Group>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1rem",
              maxWidth: "100%",
              flexWrap: "wrap",
            }}
          >
            <button className="btn" onClick={exportToCsv}>
              Export to CSV
            </button>
            <label for="file-csv" className="btn btn-blue">
              Import from CSV
            </label>
            <input
              onChange={importFromCsv}
              id="file-csv"
              type="file"
              accept=".csv"
              required
              style={{ display: "none" }}
            />
          </div>
        </div>

        <Table columns={columns} dataSource={dataSource} scroll={{ x: "max-content" }} />
      </div>
    </div>
  );
};

export default TransactionSearch;
