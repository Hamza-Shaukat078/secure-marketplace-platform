import React from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export default function NotFound() {
  return (
    <Card>
      <CardBody>
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-lg font-semibold">Page not found</div>
            <div className="mt-1 text-sm text-subtle">The page you requested does not exist.</div>
          </div>
          <div className="flex gap-2">
            <Link to="/">
              <Button>Go home</Button>
            </Link>
            <Link to="/products">
              <Button variant="secondary">Browse products</Button>
            </Link>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
