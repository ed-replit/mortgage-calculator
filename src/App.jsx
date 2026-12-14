import React, { useState } from 'react';
import { calculateAmortizationSchedule } from './utils/mortgage';
import MortgageForm from './components/MortgageForm';
import ResultsDisplay from './components/ResultsDisplay';
import AmortizationTable from './components/AmortizationTable';

function downloadSchedule({ monthlyPayment, principal, interest, balance }) {
  const rows = principal.map((amount, index) => [
    index + 1,
    monthlyPayment.toFixed(2),
    amount.toFixed(2),
    interest[index].toFixed(2),
    balance[index + 1].toFixed(2),
  ].join(','));
  const csv = ['Payment #,Payment,Principal,Interest,Balance', ...rows].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'amortization-schedule.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function App() {
  const [results, setResults] = useState(null);
  const [fees, setFees] = useState(null);
  const [showAmortization, setShowAmortization] = useState(false);

  const handleCalculate = (price, rate, term, tax, insurance, other) => {
    const calculationResults = calculateAmortizationSchedule(price, rate, term);
    setResults(calculationResults);
    setFees({ tax, insurance, other });
    setShowAmortization(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Mortgage Calculator</h1>
          <p className="text-gray-600">Calculate monthly payments and view amortization schedules</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <MortgageForm onCalculate={handleCalculate} />
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <ResultsDisplay results={results} fees={fees} />
          </div>
        </div>

        {results && (
          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">Amortization Schedule</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => downloadSchedule(results)}
                  className="px-4 py-2 border border-indigo-600 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                  Download CSV
                </button>
                <button
                  onClick={() => setShowAmortization(!showAmortization)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  {showAmortization ? 'Hide' : 'Show'} Schedule
                </button>
              </div>
            </div>
            
            {showAmortization && (
              <AmortizationTable 
                balance={results.balance}
                principal={results.principal}
                interest={results.interest}
                monthlyPayment={results.monthlyPayment}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
