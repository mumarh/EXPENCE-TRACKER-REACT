import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { PlusCircle, Sun, Moon, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

const ExpenseForm = () => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [timeFilterType, setTimeFilterType] = useState("all");
  const [selectedWeek, setSelectedWeek] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => JSON.parse(localStorage.getItem("darkMode")) || false
  );
  const [datashow, setDatashow] = useState(
    () => JSON.parse(localStorage.getItem("expenses")) || []
  );
  const [edit, setEdit] = useState(false);
  const [currindex, setCurrindex] = useState(null);
  const [data, setData] = useState({
    amount: "",
    category: "",
    item: "",
    date: "",
  });

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(datashow));
  }, [datashow]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const handleInput = (e) =>
    setData({ ...data, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!data.amount || !data.item || !data.category || !data.date) {
      toast.error("Please fill all fields!");
      return;
    }

    if (edit && currindex !== null) {
      let temp = [...datashow];
      temp[currindex] = { ...data, id: temp[currindex].id };
      setDatashow(temp);
      toast.success("Expense Updated Successfully");
      setEdit(false);
      setCurrindex(null);
    } else {
      setDatashow([...datashow, { ...data, id: Date.now() }]);
      toast.success("Expense Added Successfully");
    }
    setData({ amount: "", category: "", item: "", date: "" });
  };

  const handleDelete = (index) => {
    let temp = [...datashow];
    temp.splice(index, 1);
    setDatashow(temp);
    toast.success("Expense Deleted Successfully");
  };

  const handleEdit = (index) => {
    setData(datashow[index]);
    setEdit(true);
    setCurrindex(index);
  };

  const filteredData = datashow.filter((item) => {
    const searchMatch =
      !search ||
      item.amount.toString().includes(search.toLowerCase()) ||
      (item.category &&
        item.category.toLowerCase().includes(search.toLowerCase())) ||
      (item.item && item.item.toLowerCase().includes(search.toLowerCase())) ||
      (item.date && item.date.includes(search));

    const categoryMatch =
      categoryFilter === "All" || item.category === categoryFilter;

    return searchMatch && categoryMatch;
  });

  const getISOWeek = (date) => {
    const tmpDate = new Date(date);
    tmpDate.setHours(0, 0, 0, 0);
    tmpDate.setDate(tmpDate.getDate() + 3 - ((tmpDate.getDay() + 6) % 7));
    const week1 = new Date(tmpDate.getFullYear(), 0, 4);
    return (
      1 +
      Math.round(
        ((tmpDate - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
      )
    );
  };

  const finalFilteredData = filteredData.filter((item) => {
    const expenseDate = new Date(item.date);
    let include = true;

    if (timeFilterType === "week" && selectedWeek) {
      const [year, week] = selectedWeek.split("-W").map(Number);
      const expenseWeek = getISOWeek(expenseDate);
      include = expenseDate.getFullYear() === year && expenseWeek === week;
    }

    if (timeFilterType === "month" && selectedMonth && selectedYear) {
      include =
        expenseDate.getMonth() === Number(selectedMonth) &&
        expenseDate.getFullYear() === Number(selectedYear);
    }

    if (timeFilterType === "year" && selectedYear) {
      include = expenseDate.getFullYear() === Number(selectedYear);
    }

    return include;
  });

  const totalAmount = finalFilteredData.reduce(
    (acc, curr) => acc + Number(curr.amount),
    0
  );

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen flex justify-center items-start md:items-center bg-gradient-to-br from-green-100 via-gray-100 to-gray-200 dark:from-gray-800 dark:via-gray-900 dark:to-black px-4 py-6 transition-all">
        <motion.div className="flex flex-col md:flex-row md:items-start items-center gap-6 w-full max-w-6xl">
          {/* Form */}
          <div
            className={`backdrop-blur-lg p-6 md:p-8 rounded-2xl w-full max-w-md mx-auto flex-shrink-0 transition-all ${
              darkMode
                ? "bg-gray-800/50 border border-gray-700/40 shadow-[0_0_25px_rgba(0,255,128,0.3)]"
                : "bg-white/40 border-2 border-gray-400 shadow-[0_0_20px_rgba(0,0,0,0.3)]"
            }`}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">
                Expense Tracker
              </h2>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-lg bg-white/30 dark:bg-gray-700/40 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:scale-105 hover:bg-white/50 dark:hover:bg-gray-600/60 transition"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3 h-3 sm:w-4 sm:h-4" /> Light
                  </>
                ) : (
                  <>
                    <Moon className="w-3 h-3 sm:w-4 sm:h-4" /> Dark
                  </>
                )}
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Amount */}
              <div>
                <label
                  htmlFor="amount"
                  className="block font-semibold mb-1 text-gray-700 dark:text-gray-200"
                >
                  Amount
                </label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={data.amount}
                  onChange={handleInput}
                  placeholder="Enter amount"
                  className="w-full px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-700/60 border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                />
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="block font-semibold mb-1 text-gray-700 dark:text-gray-200"
                >
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={data.category}
                  onChange={handleInput}
                  className="w-full px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-700/60 border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                >
                  <option value="">Select Category</option>
                  <option>Food</option>
                  <option>Transport</option>
                  <option>Shopping</option>
                  <option>Entertainment</option>
                  <option>Savings</option>
                  <option>Health</option>
                  <option>Education</option>
                  <option>Utilities</option>
                  <option>Bills</option>
                  <option>Travel</option>
                  <option>Other</option>
                </select>
              </div>

              {/* Item */}
              <div>
                <label
                  htmlFor="item"
                  className="block font-semibold mb-1 text-gray-700 dark:text-gray-200"
                >
                  Item
                </label>
                <input
                  type="text"
                  id="item"
                  name="item"
                  value={data.item}
                  onChange={handleInput}
                  placeholder="Enter item name"
                  className="w-full px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-700/60 border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                />
              </div>

              {/* Date */}
              <div>
                <label
                  htmlFor="date"
                  className="block font-semibold mb-1 text-gray-700 dark:text-gray-200"
                >
                  Date
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={data.date}
                  onChange={handleInput}
                  className="w-full px-3 py-2 rounded-lg bg-white/50 dark:bg-gray-700/60 border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
                />
              </div>

              <button
                type="submit"
                className={`flex items-center justify-center gap-2 w-full text-white py-2 rounded-lg transition font-semibold hover:scale-105 ${
                  darkMode
                    ? "bg-green-500/80 hover:bg-green-600/90 shadow-lg shadow-green-400/30"
                    : "bg-gray-800/80 hover:bg-gray-900/90 shadow-lg shadow-gray-800/60"
                }`}
              >
                <PlusCircle className="w-5 h-5" />
                {edit ? "Update Expense" : "Add Expense"}
              </button>
            </form>

            {/* Total + Dynamic Filter */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
              <h4 className="font-bold text-gray-800 dark:text-gray-100">
                Total Amount: {totalAmount}
              </h4>

              {/* Time Filter Type */}
              <select
                value={timeFilterType}
                onChange={(e) => setTimeFilterType(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-900 bg-white dark:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                <option
                  className="text-gray-900 dark:text-gray-100 font-semibold"
                  value="all"
                >
                  Total Amount
                </option>
                <option
                  className="text-gray-900 dark:text-gray-100 font-semibold"
                  value="week"
                >
                  Week
                </option>
                <option
                  className="text-gray-900 dark:text-gray-100 font-semibold"
                  value="month"
                >
                  Month
                </option>
                <option
                  className="text-gray-900 dark:text-gray-100 font-semibold"
                  value="year"
                >
                  Year
                </option>
              </select>

              {/* Week Picker */}
              {timeFilterType === "week" && (
                <input
                  type="week"
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              )}

              {/* Month + Year Picker */}
              {timeFilterType === "month" && (
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full sm:w-32 px-3 py-2 rounded-lg border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-green-400"
                  >
                    <option
                      value=""
                      className="text-gray-900 dark:text-gray-100"
                    >
                      Select Month
                    </option>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option
                        key={i}
                        value={i}
                        className="text-gray-900 dark:text-gray-100"
                      >
                        {new Date(0, i).toLocaleString("default", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full sm:w-32 px-3 py-2 rounded-lg border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-green-400"
                  >
                    <option
                      value=""
                      className="text-gray-900 dark:text-gray-100"
                    >
                      Select Year
                    </option>
                    {Array.from({ length: 10 }, (_, i) => {
                      const year = new Date().getFullYear() - i;
                      return (
                        <option
                          key={year}
                          value={year}
                          className="text-gray-900 dark:text-gray-100"
                        >
                          {year}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Year Picker */}
              {timeFilterType === "year" && (
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-gray-400 dark:border-gray-600 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700/80 focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <option value="" className="text-gray-900 dark:text-gray-100">
                    Select Year
                  </option>
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option
                        key={year}
                        value={year}
                        className="text-gray-900 dark:text-gray-100"
                      >
                        {year}
                      </option>
                    );
                  })}
                </select>
              )}
            </div>

            <ToastContainer />
          </div>

          <div className="flex flex-col items-center w-full gap-4">
            {/* Search + Category */}
            <div className="w-full max-w-md flex flex-col sm:flex-row gap-2">
              <input
                type="search"
                placeholder="Search Expense"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 rounded-lg text-center bg-white/70 border border-gray-400 dark:bg-gray-700/70 dark:border-gray-600 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 transition"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full sm:w-40 px-3 py-2 rounded-lg bg-white/50 border border-gray-400 dark:bg-gray-700/60 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-green-400"
              >
                <option value="All">All Categories</option>
                <option>Food</option>
                <option>Transport</option>
                <option>Shopping</option>
                <option>Entertainment</option>
                <option>Savings</option>
                <option>Health</option>
                <option>Education</option>
                <option>Utilities</option>
                <option>Bills</option>
                <option>Travel</option>
                <option>Other</option>
              </select>
            </div>

            {/* Table */}
            {/* Table view for big screens */}
            <div className="w-full md:max-w-2xl mx-auto flex justify-center">
              {/* Table + Card combined */}
              {filteredData.length > 0 ? (
                <>
                  {/* Big screen table */}
                  <div className="hidden sm:block w-full md:max-w-2xl mx-auto flex justify-center">
                    <div
                      className={`w-full rounded-xl overflow-hidden border ${
                        darkMode
                          ? "shadow-[0_0_25px_rgba(34,197,94,0.3)] border-green-400/30"
                          : "border-2 border-gray-400 shadow-[0_0_20px_rgba(0,0,0,0.3)]"
                      }`}
                    >
                      <table className="table-fixed w-full border-collapse backdrop-blur-lg bg-white/50 dark:bg-gray-800/50 rounded-xl text-sm md:text-base text-center">
                        <thead
                          className={`transition ${
                            darkMode
                              ? "bg-green-500/80 text-white"
                              : "bg-gray-800/80 text-white"
                          }`}
                        >
                          <tr>
                            <th className="p-2 sm:p-3 w-10">#</th>
                            <th className="p-2 sm:p-3">Amount</th>
                            <th className="p-2 sm:p-3">Item</th>
                            <th className="p-2 sm:p-3">Category</th>
                            <th className="p-2 sm:p-3">Date</th>
                            <th className="p-2 sm:p-3 w-28">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredData.map((item, index) => (
                            <tr
                              key={item.id}
                              className={`transition ${
                                darkMode
                                  ? "bg-gray-700/40 hover:bg-gray-600/60 text-gray-100"
                                  : index % 2 === 0
                                  ? "bg-gray-100/70 hover:bg-gray-200/90 text-gray-900"
                                  : "bg-gray-200/70 hover:bg-gray-300/90 text-gray-900"
                              }`}
                            >
                              <td className="p-2 sm:p-3">{index + 1}</td>
                              <td className="p-2 sm:p-3">{item.amount}</td>
                              <td className="p-2 sm:p-3">{item.item}</td>
                              <td className="p-2 sm:p-3">{item.category}</td>
                              <td className="p-2 sm:p-3">{item.date}</td>
                              <td className="p-2 sm:p-3 flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleEdit(index)}
                                  className="p-2 rounded-lg bg-blue-500/70 hover:bg-blue-600/90 text-white transition hover:scale-110 shadow-md flex items-center justify-center"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(index)}
                                  className="p-2 rounded-lg bg-red-500/70 hover:bg-red-600/90 text-white transition hover:scale-110 shadow-md flex items-center justify-center"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Small screen card */}
                  <div className="block sm:hidden w-full space-y-4">
                    {filteredData.map((item, index) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-xl border flex flex-col gap-2 ${
                          darkMode
                            ? "bg-gray-800/60 border-gray-700/40 text-gray-100"
                            : "bg-white/50 border-gray-400 text-gray-900"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-semibold">{item.item}</h4>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(index)}
                              className="p-1 rounded-lg bg-blue-500/70 hover:bg-blue-600/90 text-white transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(index)}
                              className="p-1 rounded-lg bg-red-500/70 hover:bg-red-600/90 text-white transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p>Amount: {item.amount}</p>
                        <p>Category: {item.category}</p>
                        <p>Date: {item.date}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="w-full text-center py-6 text-gray-700 dark:text-gray-200 font-semibold">
                  No Records Found
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ExpenseForm;
