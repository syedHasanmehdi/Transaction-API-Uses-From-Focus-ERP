import { useEffect, useState } from 'react'
import apiService from './services/apiService'
import './Transaction.css'

const Transaction = () => {
  const [salesAccounts, setSalesAccounts] = useState([])
  const [customerAccounts, setCustomerAccounts] = useState([])
  const [items, setItems] = useState([])
  const [form, setForm] = useState({
    salesAccountId: '',
    customerAccountId: '',
    itemId: '',
    quantity: '',
    rate: ''
  })
  const [loading, setLoading] = useState({ accounts: true, items: true })
  const [message, setMessage] = useState('')
  const [sessionId, setSessionId] = useState('')

  useEffect(() => {
    const loginAndLoadData = async () => {
      try {
        const sessId = await apiService.login()
        if (!sessId) {
          throw new Error('Session ID not returned from login')
        }
        setSessionId(sessId)

        // Fetch accounts list and products list in parallel
        const [accountsList, productsList] = await Promise.all([
          apiService.fetchAccounts(sessId),
          apiService.fetchProducts(sessId)
        ])

        //  {
        //   masterId: 1,
        //   name: 'Sales Account 1',
        //   iAccountType: 'Sales'
        // }

        const sales = accountsList
          .filter((item) => String(item?.iAccountType || '').toLowerCase() === 'sales')
          .map((item) => ({
            id: item?.iMasterId ?? item?.Id ?? item?.id,
            name: item?.sName ?? item?.name ?? 'Unnamed Sales Account'
          }))

          //console.log('Sales Accounts:', sales);

        const customers = accountsList
          .filter((item) => String(item?.iAccountType || '').toLowerCase() === 'customer')
          .map((item) => ({
            id: item?.iMasterId ?? item?.Id ?? item?.id,
            name: item?.sName ?? item?.name ?? 'Unnamed Customer Account'
          }))

        const products = productsList.map((item) => ({
          id: item?.iMasterId ?? item?.Id ?? item?.id,
          name: item?.sName ?? item?.name ?? 'Unnamed Item'
        }))

        setSalesAccounts(sales)
        setCustomerAccounts(customers)
        setItems(products)
      } catch (error) {
        console.error('Initialization error:', error)
        setMessage('Unable to login or load data.')
      } finally {
        setLoading({ accounts: false, items: false })
      }
    }

    loginAndLoadData()
  }, [])

  const handleChange = (event) => {
    console.log('handleChange event:', event.target)
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.salesAccountId || !form.customerAccountId || !form.itemId || !form.quantity || !form.rate) {
      setMessage('Please fill in all the fields.')
      return
    }

    const payload = {
      data: [
        {
          Header: {
            CustomerAC__Id: Number(form.customerAccountId),
            SalesAC__Id: Number(form.salesAccountId)
          },
          Body: [
            {
              Item__Id: Number(form.itemId),
              Quantity: Number(form.quantity),
              Rate: Number(form.rate)
            }
          ]
        }
      ]
    }

    try {
      await apiService.createSalesInvoice(payload, sessionId)

      setMessage('Sales invoice created successfully.')
      setForm({
        salesAccountId: '',
        customerAccountId: '',
        itemId: '',
        quantity: '',
        rate: ''
      })
    } catch (error) {
      console.error('Error creating invoice:', error)
      setMessage('Unable to create sales invoice.')
    }
  }

  return (
    <div className="transaction-container">
      <h1 className="transaction-title">Transaction</h1>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <div className="transaction-row">
          <div className="transaction-field-group">
            <label className="transaction-label">Sales Account</label>
            <select
              name="salesAccountId"
              value={form.salesAccountId}
              onChange={handleChange}
              className="transaction-input"
              disabled={loading.accounts}
            >
              <option value="">Select sales account</option>
              {salesAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>

          <div className="transaction-field-group">
            <label className="transaction-label">Customer Account</label>
            <select
              name="customerAccountId"
              value={form.customerAccountId}
              onChange={handleChange}
              className="transaction-input"
              disabled={loading.accounts}
            >
              <option value="">Select customer account</option>
              {customerAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="transaction-row">
          <div className="transaction-field-group">
            <label className="transaction-label">Items</label>
            <select
              name="itemId"
              value={form.itemId}
              onChange={handleChange}
              className="transaction-input"
              disabled={loading.items}
            >
              <option value="">Select item</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="transaction-field-group">
            <label className="transaction-label">Quantity</label>
            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              className="transaction-input"
              placeholder="Enter quantity"
            />
          </div>

          <div className="transaction-field-group">
            <label className="transaction-label">Rate</label>
            <input
              type="number"
              name="rate"
              value={form.rate}
              onChange={handleChange}
              className="transaction-input"
              placeholder="Enter rate"
            />
          </div>
        </div>

        <div  style={{display:"flex", justifyContent:"center", marginTop:"20px"}}>
        <button type="submit" className="transaction-button">
          Create Sales
        </button>
        </div>
      </form>

      {message ? <p className="transaction-message">{message}</p> : null}
    </div>
  )
}

export default Transaction
