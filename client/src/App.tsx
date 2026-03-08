import { gql } from '@apollo/client'
import { useLazyQuery, useQuery } from '@apollo/client/react'
import { useCallback, useMemo, useState } from 'react'
import './App.css'

interface User {
  id: string
  name: string
  email: string
  age: number
  isMarried: boolean
}

interface GetUsersResponse {
  getUsers: User[]
}

interface GetUserByIdResponse {
  getUserById: User | null
}

interface GetUserByIdVariables {
  id: string
}

const GET_USERS = gql`
  query getUsers {
    getUsers {
      id
      name
      email
      age
      isMarried
    }
  }
`

const GET_USER_BY_ID = gql`
  query getUserById($id: ID!) {
    getUserById(id: $id) {
      id
      name
      email
      age
      isMarried
    }
  }
`

type UserTableProps = {
  users: User[]
  title: string
}

function UserTable({ users, title }: UserTableProps) {
  return (
    <section className="section">
      <h2>{title}</h2>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th>Married</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.age}</td>
                <td>{user.isMarried ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function App() {
  const [inputId, setInputId] = useState('')
  const [isSearchMode, setIsSearchMode] = useState(false)
  const [validationError, setValidationError] = useState('')

  const {
    data: usersData,
    loading: usersLoading,
    error: usersError,
  } = useQuery<GetUsersResponse>(GET_USERS, {
    skip: isSearchMode,
    fetchPolicy: 'cache-first',
  })

  const [
    fetchUserById,
    {
      data: searchedUserData,
      loading: searchedUserLoading,
      error: searchedUserError,
    },
  ] = useLazyQuery<GetUserByIdResponse, GetUserByIdVariables>(GET_USER_BY_ID, {
    fetchPolicy: 'network-only',
  })

  const trimmedInputId = useMemo(() => inputId.trim(), [inputId])

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setInputId(event.target.value)

      if (validationError) {
        setValidationError('')
      }
    },
    [validationError]
  )

  const handleSearch = useCallback(() => {
    if (!trimmedInputId) {
      setValidationError('Please enter a user ID.')
      return
    }

    setValidationError('')
    setIsSearchMode(true)

    fetchUserById({
      variables: { id: trimmedInputId },
    })
  }, [trimmedInputId, fetchUserById])

  const handleReset = useCallback(() => {
    setInputId('')
    setValidationError('')
    setIsSearchMode(false)
  }, [])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        handleSearch()
      }
    },
    [handleSearch]
  )

  const allUsers = usersData?.getUsers ?? []
  const searchedUser = searchedUserData?.getUserById ?? null

  const renderValidationError = () =>
    validationError ? <p className="message error">{validationError}</p> : null

  const renderSearchControls = () => (
    <section className="controls">
      <input
        type="text"
        placeholder="Enter user ID"
        value={inputId}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
      />

      <button onClick={handleSearch}>Search User</button>
      <button onClick={handleReset}>Show All Users</button>
    </section>
  )

  const renderUsersLoading = () => <p className="message">Loading users...</p>

  const renderUsersError = () => (
    <p className="message error">Error: {usersError?.message}</p>
  )

  const renderSearchLoading = () => (
    <p className="message">Loading selected user...</p>
  )

  const renderSearchError = () => (
    <p className="message error">Error: {searchedUserError?.message}</p>
  )

  const renderNoUsers = () => <p className="message">No users available.</p>

  const renderNoSearchResult = () => (
    <p className="message error">No user found with this ID.</p>
  )

  const renderAllUsersSection = () => {
    if (usersLoading) return renderUsersLoading()
    if (usersError) return renderUsersError()
    if (!allUsers.length) return renderNoUsers()

    return <UserTable users={allUsers} title="All Users" />
  }

  const renderSearchedUserSection = () => {
    if (searchedUserLoading) return renderSearchLoading()
    if (searchedUserError) return renderSearchError()
    if (!searchedUser) return renderNoSearchResult()

    return <UserTable users={[searchedUser]} title="Selected User" />
  }

  const renderContent = () => {
    if (isSearchMode) {
      return renderSearchedUserSection()
    }

    return renderAllUsersSection()
  }

  return (
    <main className="app-container">
      <h1>GraphQL Users</h1>
      {renderSearchControls()}
      {renderValidationError()}
      {renderContent()}
    </main>
  )
}

export default App