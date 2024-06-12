import React from 'react';

export default function FormTemplate() {
  return (
    <form>

    <div className="space-y-5">
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-6">  
        <div className="col-span-full">
            <label htmlFor="items" className="block text-sm font-medium leading-6 text-gray-900">
              Enter Your List of Items
            </label>
            <div className="mt-2">
              <textarea
                id="items"
                name="items"
                rows={3}
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 pl-2"
                defaultValue={''}
              />
            </div>
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="budget" className="block text-sm font-medium leading-6 text-gray-900">
              Budget
            </label>
            <div className="mt-2">
              <div className="flex rounded-md shadow-sm ring-1 ring-inset ring-gray-300 focus-within:ring-2 focus-within:ring-inset focus-within:ring-indigo-600 sm:max-w-md">
                <input
                  type="text"
                  name="budget"
                  id="budget"
                  autoComplete="budget"
                  className="block flex-1 border-0 bg-transparent py-1.5 pl-1 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 pl-2"
                  placeholder="$"
                />
              </div>
            </div>
          </div>
      </div>
    </div>
    <div class="mt-6 flex items-center justify-center" style={{ marginTop: '15%' }} >
      <button
        type="submit"
        className="rounded-md bg-[#67C6FD] px-10 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67C6FD]"
      >
        Search
      </button>
    </div>
  </form>
  )
}
